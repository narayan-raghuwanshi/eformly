import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { getUser } from "@/lib/middleware"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const userId = await getUser(request)
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const format = searchParams.get("format") || "csv"

    const db = await getDatabase()

    // Verify form ownership
    const forms = db.collection("forms")
    const form = await forms.findOne({ _id: new ObjectId(id), userId })
    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 })
    }

    const formResponses = db.collection("form_responses")
    const responses = await formResponses.find({ formId: id }).sort({ submittedAt: -1 }).toArray()

    if (format === "csv") {
      // Generate CSV
      const headers = ["Submitted At", "IP Address", ...form.fields.map((field: any) => field.label)]
      const csvRows = [headers.join(",")]

      responses.forEach((response) => {
        const row = [
          new Date(response.submittedAt).toLocaleString(),
          response.ipAddress || "unknown",
          ...form.fields.map((field: any) => {
            const value = response.responses[field.id]
            if (Array.isArray(value)) {
              return `"${value.join(", ")}"`
            }
            return `"${value || ""}"`
          }),
        ]
        csvRows.push(row.join(","))
      })

      const csvContent = csvRows.join("\n")

      return new NextResponse(csvContent, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="${form.title}-responses.csv"`,
        },
      })
    } else if (format === "json") {
      // Generate JSON
      const jsonData = {
        form: {
          title: form.title,
          description: form.description,
          fields: form.fields,
        },
        responses: responses.map((response) => ({
          id: response._id,
          submittedAt: response.submittedAt,
          ipAddress: response.ipAddress,
          responses: response.responses,
        })),
        exportedAt: new Date(),
        totalResponses: responses.length,
      }

      return new NextResponse(JSON.stringify(jsonData, null, 2), {
        headers: {
          "Content-Type": "application/json",
          "Content-Disposition": `attachment; filename="${form.title}-responses.json"`,
        },
      })
    }

    return NextResponse.json({ error: "Invalid format" }, { status: 400 })
  } catch (error) {
    console.error("Export responses error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { getUser } from "@/lib/middleware"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { responses } = body

    const db = await getDatabase()
    const formResponses = db.collection("form_responses")

    // Verify form exists and is published
    const forms = db.collection("forms")
    const form = await forms.findOne({ _id: new ObjectId(id), isPublished: true })

    if (!form) {
      return NextResponse.json({ error: "Form not found or not published" }, { status: 404 })
    }

    // Save response
    const result = await formResponses.insertOne({
      formId: id,
      responses,
      submittedAt: new Date(),
      ipAddress: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
    })

    // Update form stats
    await forms.updateOne(
      { _id: new ObjectId(id) },
      {
        $inc: { "stats.totalResponses": 1 },
        $set: { "stats.lastResponseAt": new Date() },
      },
    )

    return NextResponse.json(
      {
        _id: result.insertedId,
        message: "Response submitted successfully",
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Submit response error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const userId = await getUser(request)
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const db = await getDatabase()

    // Verify form ownership
    const forms = db.collection("forms")
    const form = await forms.findOne({ _id: new ObjectId(id), userId })
    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 })
    }

    const formResponses = db.collection("form_responses")
    const responses = await formResponses.find({ formId: id }).sort({ submittedAt: -1 }).toArray()

    return NextResponse.json(responses)
  } catch (error) {
    console.error("Get responses error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

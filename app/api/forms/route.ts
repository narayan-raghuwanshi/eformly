import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { getUser } from "@/lib/middleware"
import { createFormSchema } from "@/lib/validations"

export async function GET(request: NextRequest) {
  try {
    const userId = await getUser(request)
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const db = await getDatabase()
    const forms = db.collection("forms")

    const userForms = await forms.find({ userId }).sort({ createdAt: -1 }).toArray()

    return NextResponse.json(userForms)
  } catch (error) {
    console.error("Get forms error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getUser(request)
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { title, description, template } = createFormSchema.parse(body)

    const db = await getDatabase()
    const forms = db.collection("forms")

    // Generate unique slug
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now()

    const newForm = {
      userId,
      title,
      description: description || "",
      fields: [],
      settings: {
        theme: "light" as const,
        layout: template || ("single-page" as const),
      },
      isPublished: false,
      slug,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await forms.insertOne(newForm)

    return NextResponse.json(
      {
        _id: result.insertedId,
        ...newForm,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Create form error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

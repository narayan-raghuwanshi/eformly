import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params
    const db = await getDatabase()
    const forms = db.collection("forms")

    const form = await forms.findOne({
      slug,
      isPublished: true,
    })

    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 })
    }

    return NextResponse.json(form)
  } catch (error) {
    console.error("Get public form error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

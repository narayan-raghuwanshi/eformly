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

    const db = await getDatabase()

    // Verify form ownership
    const forms = db.collection("forms")
    const form = await forms.findOne({ _id: new ObjectId(id), userId })
    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 })
    }

    const formResponses = db.collection("form_responses")

    // Get basic stats
    const totalResponses = await formResponses.countDocuments({ formId: id })

    // Get responses over time (last 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const responsesOverTime = await formResponses
      .aggregate([
        { $match: { formId: id, submittedAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$submittedAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ])
      .toArray()

    // Get field analytics
    const responses = await formResponses.find({ formId: id }).toArray()
    const fieldAnalytics = form.fields.map((field: any) => {
      const fieldResponses = responses
        .map((r) => r.responses[field.id])
        .filter((value) => value !== undefined && value !== null && value !== "")

      const analytics: any = {
        fieldId: field.id,
        fieldLabel: field.label,
        fieldType: field.type,
        totalResponses: fieldResponses.length,
        responseRate: totalResponses > 0 ? ((fieldResponses.length / totalResponses) * 100).toFixed(1) : 0,
      }

      if (field.type === "select" || field.type === "radio") {
        // Count occurrences of each option
        const optionCounts: Record<string, number> = {}
        fieldResponses.forEach((response) => {
          optionCounts[response] = (optionCounts[response] || 0) + 1
        })
        analytics.optionCounts = optionCounts
      } else if (field.type === "checkbox") {
        // Count occurrences of each option in arrays
        const optionCounts: Record<string, number> = {}
        fieldResponses.forEach((response) => {
          if (Array.isArray(response)) {
            response.forEach((option) => {
              optionCounts[option] = (optionCounts[option] || 0) + 1
            })
          }
        })
        analytics.optionCounts = optionCounts
      } else if (field.type === "rating") {
        // Calculate average rating
        const ratings = fieldResponses.filter((r) => typeof r === "number")
        const average =
          ratings.length > 0 ? (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1) : 0
        analytics.averageRating = average

        // Count each rating
        const ratingCounts: Record<string, number> = {}
        ratings.forEach((rating) => {
          ratingCounts[rating.toString()] = (ratingCounts[rating.toString()] || 0) + 1
        })
        analytics.ratingCounts = ratingCounts
      } else if (field.type === "number") {
        // Calculate min, max, average for numbers
        const numbers = fieldResponses.map((r) => Number.parseFloat(r)).filter((n) => !isNaN(n))

        if (numbers.length > 0) {
          analytics.min = Math.min(...numbers)
          analytics.max = Math.max(...numbers)
          analytics.average = (numbers.reduce((sum, n) => sum + n, 0) / numbers.length).toFixed(2)
        }
      }

      return analytics
    })

    return NextResponse.json({
      totalResponses,
      responsesOverTime,
      fieldAnalytics,
      form: {
        title: form.title,
        createdAt: form.createdAt,
        isPublished: form.isPublished,
      },
    })
  } catch (error) {
    console.error("Get analytics error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

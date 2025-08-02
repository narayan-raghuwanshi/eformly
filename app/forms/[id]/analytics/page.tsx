"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, Users, TrendingUp, Calendar, Star } from "lucide-react"
import Link from "next/link"
import type { FormAnalytics } from "@/types"

export default function FormAnalyticsPage() {
  const params = useParams()
  const [analytics, setAnalytics] = useState<FormAnalytics | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (params.id) {
      fetchAnalytics()
    }
  }, [params.id])

  const fetchAnalytics = async () => {
    try {
      const response = await fetch(`/api/forms/${params.id}/analytics`)
      if (response.ok) {
        const data = await response.json()
        setAnalytics(data)
      }
    } catch (error) {
      console.error("Error fetching analytics:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    )
  }

  if (!analytics) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-black mb-2">Analytics not found</h1>
          <p className="text-gray-600">Unable to load analytics for this form.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" asChild className="text-gray-600 hover:text-black hover:bg-gray-50">
                <Link href="/dashboard">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Link>
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-black">{analytics.form.title}</h1>
                <p className="text-gray-600">Form Analytics</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Responses</CardTitle>
              <Users className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-black">{analytics.totalResponses}</div>
            </CardContent>
          </Card>

          <Card className="bg-white border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Response Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-black">
                {analytics.fieldAnalytics.length > 0
                  ? `${(analytics.fieldAnalytics.reduce((sum, field) => sum + Number.parseFloat(field.responseRate), 0) / analytics.fieldAnalytics.length).toFixed(1)}%`
                  : "0%"}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Created</CardTitle>
              <Calendar className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-black">
                {new Date(analytics.form.createdAt).toLocaleDateString()}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Status</CardTitle>
              <div className={`h-2 w-2 rounded-full ${analytics.form.isPublished ? "bg-green-500" : "bg-gray-400"}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-black">{analytics.form.isPublished ? "Published" : "Draft"}</div>
            </CardContent>
          </Card>
        </div>

        {/* Responses Over Time */}
        <Card className="bg-white border-gray-200 mb-8">
          <CardHeader>
            <CardTitle className="text-black">Responses Over Time (Last 30 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            {analytics.responsesOverTime.length > 0 ? (
              <div className="space-y-4">
                {analytics.responsesOverTime.map((day) => (
                  <div key={day._id} className="flex items-center space-x-4">
                    <div className="w-20 text-sm text-gray-600">{day._id}</div>
                    <div className="flex-1">
                      <Progress
                        value={(day.count / Math.max(...analytics.responsesOverTime.map((d) => d.count))) * 100}
                        className="h-2"
                      />
                    </div>
                    <div className="w-12 text-sm font-medium text-black">{day.count}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No responses in the last 30 days</p>
            )}
          </CardContent>
        </Card>

        {/* Field Analytics */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-black">Field Analytics</h2>

          {analytics.fieldAnalytics.map((field) => (
            <Card key={field.fieldId} className="bg-white border-gray-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-black">{field.fieldLabel}</CardTitle>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500 capitalize">{field.fieldType}</span>
                    <span className="text-sm font-medium text-black">{field.responseRate}% response rate</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {field.optionCounts && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-black">Response Distribution</h4>
                    {Object.entries(field.optionCounts).map(([option, count]) => (
                      <div key={option} className="flex items-center space-x-4">
                        <div className="w-32 text-sm text-gray-600 truncate">{option}</div>
                        <div className="flex-1">
                          <Progress value={(count / field.totalResponses) * 100} className="h-2" />
                        </div>
                        <div className="w-16 text-sm font-medium text-black">
                          {count} ({((count / field.totalResponses) * 100).toFixed(1)}%)
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {field.averageRating && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-black">Average Rating</h4>
                    <div className="flex items-center space-x-2">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-5 h-5 ${
                              star <= Number.parseFloat(field.averageRating!)
                                ? "text-yellow-400 fill-current"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-lg font-medium text-black">{field.averageRating}/5</span>
                    </div>
                    {field.ratingCounts && (
                      <div className="grid grid-cols-5 gap-2 mt-4">
                        {[5, 4, 3, 2, 1].map((rating) => (
                          <div key={rating} className="text-center">
                            <div className="text-sm font-medium text-black">{rating}★</div>
                            <div className="text-sm text-gray-600">{field.ratingCounts![rating.toString()] || 0}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {field.min !== undefined && field.max !== undefined && (
                  <div className="space-y-2">
                    <h4 className="font-medium text-black">Number Statistics</h4>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <div className="text-sm text-gray-600">Minimum</div>
                        <div className="text-lg font-medium text-black">{field.min}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Average</div>
                        <div className="text-lg font-medium text-black">{field.average}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Maximum</div>
                        <div className="text-lg font-medium text-black">{field.max}</div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

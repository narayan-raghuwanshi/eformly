"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ArrowLeft, Download, Search, Filter, Calendar, Users, FileText, MoreHorizontal } from "lucide-react"
import Link from "next/link"
import type { Form, FormResponse } from "@/types"
import { toast } from "@/components/ui/use-toast"

export default function FormResponsesPage() {
  const params = useParams()
  const [form, setForm] = useState<Form | null>(null)
  const [responses, setResponses] = useState<FormResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    if (params.id) {
      fetchFormAndResponses()
    }
  }, [params.id])

  const fetchFormAndResponses = async () => {
    try {
      const [formResponse, responsesResponse] = await Promise.all([
        fetch(`/api/forms/${params.id}`),
        fetch(`/api/forms/${params.id}/responses`),
      ])

      if (formResponse.ok && responsesResponse.ok) {
        const formData = await formResponse.json()
        const responsesData = await responsesResponse.json()
        setForm(formData)
        setResponses(responsesData)
      }
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleExport = async (format: "csv" | "json") => {
    try {
      toast({
        title: "Preparing export...",
        description: `Your ${format.toUpperCase()} file is being generated.`,
      })

      const response = await fetch(`/api/forms/${params.id}/export?format=${format}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `${form?.title}-responses.${format}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)

        toast({
          title: "Export completed!",
          description: `Your ${format.toUpperCase()} file has been downloaded successfully.`,
        })
      } else {
        throw new Error("Export failed")
      }
    } catch (error) {
      console.error("Export error:", error)
      toast({
        title: "Export failed",
        description: "There was an error exporting your data. Please try again.",
        variant: "destructive",
      })
    }
  }

  const filteredResponses = responses.filter((response) => {
    if (!searchTerm) return true

    const searchLower = searchTerm.toLowerCase()
    return Object.values(response.responses).some((value) => {
      if (typeof value === "string") {
        return value.toLowerCase().includes(searchLower)
      }
      if (Array.isArray(value)) {
        return value.some((v) => v.toString().toLowerCase().includes(searchLower))
      }
      return value?.toString().toLowerCase().includes(searchLower)
    })
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-dashboard-pattern"></div>
        <div className="text-center relative z-10">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
          <p className="text-gray-600">Loading responses...</p>
        </div>
      </div>
    )
  }

  if (!form) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-dashboard-pattern"></div>
        <div className="text-center relative z-10">
          <h1 className="text-2xl font-bold text-black mb-2">Form not found</h1>
          <p className="text-gray-600">The form you're looking for doesn't exist.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 relative overflow-hidden">
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 bg-dashboard-pattern"></div>

      {/* Floating Decorative Elements */}
      <div className="floating-element top-20 right-20 text-black animate-float-slow">
        <div className="floating-circle" style={{ width: "100px", height: "100px" }}></div>
      </div>
      <div className="floating-element bottom-40 left-10 text-black animate-float-delayed">
        <div className="floating-square" style={{ width: "60px", height: "60px" }}></div>
      </div>

      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 relative z-10">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                asChild
                className="text-gray-600 hover:text-black hover:bg-gray-50 transition-colors"
              >
                <Link href="/dashboard">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Link>
              </Button>
              <div className="decorative-line">
                <h1 className="text-2xl font-bold text-black">{form.title}</h1>
                <p className="text-gray-600">Form Responses</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="border-gray-300 text-black hover:bg-gray-50 bg-transparent transition-all"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-white border-gray-200">
                  <DropdownMenuItem onClick={() => handleExport("csv")} className="text-black hover:bg-gray-50">
                    <FileText className="mr-2 h-4 w-4" />
                    Export as CSV
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport("json")} className="text-black hover:bg-gray-50">
                    <FileText className="mr-2 h-4 w-4" />
                    Export as JSON
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white/80 backdrop-blur-sm border-gray-200 decorative-corner hover:shadow-lg transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Responses</CardTitle>
              <Users className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-black">{responses.length}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-gray-200 decorative-corner hover:shadow-lg transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Form Fields</CardTitle>
              <FileText className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-black">{form.fields.length}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-gray-200 decorative-corner hover:shadow-lg transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Latest Response</CardTitle>
              <Calendar className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-black">
                {responses.length > 0 ? new Date(responses[0].submittedAt).toLocaleDateString() : "No responses"}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="bg-white/80 backdrop-blur-sm border-gray-200 mb-6">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search responses..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-gray-300 transition-all"
                  />
                </div>
              </div>
              <Button
                variant="outline"
                className="border-gray-300 text-black hover:bg-gray-50 bg-transparent transition-all"
              >
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Responses */}
        {filteredResponses.length === 0 ? (
          <Card className="bg-white/80 backdrop-blur-sm border-gray-200">
            <CardContent className="p-12 text-center">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-medium text-black mb-2">
                {responses.length === 0 ? "No responses yet" : "No matching responses"}
              </h3>
              <p className="text-gray-500">
                {responses.length === 0
                  ? "Share your form to start collecting responses"
                  : "Try adjusting your search criteria"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredResponses.map((response, index) => (
              <Card
                key={response._id}
                className="bg-white/80 backdrop-blur-sm border-gray-200 hover:shadow-lg transition-all duration-300"
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <Badge variant="outline" className="border-gray-300 text-gray-600">
                        Response #{responses.length - index}
                      </Badge>
                      <span className="text-sm text-gray-500">{new Date(response.submittedAt).toLocaleString()}</span>
                      <span className="text-sm text-gray-500">IP: {response.ipAddress || "Unknown"}</span>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-gray-100 transition-colors">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-white border-gray-200">
                        <DropdownMenuItem className="text-black hover:bg-gray-50">View Details</DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600 hover:bg-red-50">Delete Response</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {form.fields.map((field) => (
                      <div key={field.id} className="space-y-1">
                        <label className="text-sm font-medium text-gray-700">{field.label}</label>
                        <div className="text-sm text-black">
                          {(() => {
                            const value = response.responses[field.id]
                            if (value === undefined || value === null || value === "") {
                              return <span className="text-gray-400 italic">No response</span>
                            }
                            if (Array.isArray(value)) {
                              return value.join(", ")
                            }
                            if (field.type === "rating") {
                              return `${value}/5 stars`
                            }
                            return value.toString()
                          })()}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

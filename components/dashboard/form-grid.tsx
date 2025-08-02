"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Eye, Edit, Trash2, Share, Copy, Plus, BarChart3, Users } from "lucide-react"
import Link from "next/link"
import type { Form } from "@/types"
import { toast } from "@/components/ui/use-toast"

interface FormGridProps {
  forms: Form[]
  isLoading: boolean
  onFormDeleted: (formId: string) => void
}

export function FormGrid({ forms, isLoading, onFormDeleted }: FormGridProps) {
  const handleDelete = async (formId: string) => {
    if (!confirm("Are you sure you want to delete this form?")) return

    try {
      const response = await fetch(`/api/forms/${formId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        onFormDeleted(formId)
        // Keep this toast - deletion is a critical action
        toast({
          title: "Form deleted successfully",
          description: "The form has been permanently removed.",
        })
      } else {
        throw new Error("Failed to delete form")
      }
    } catch (error) {
      console.error("Error deleting form:", error)
      toast({
        title: "Failed to delete form",
        description: "Please try again. If the problem persists, contact support.",
        variant: "destructive",
      })
    }
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="animate-pulse border-gray-200">
            <CardHeader>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (forms.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center shadow-inner">
          <Plus className="w-12 h-12 text-gray-400" />
        </div>
        <h3 className="text-xl font-medium text-black mb-2">No forms yet</h3>
        <p className="text-gray-500 mb-4">Create your first form to get started</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-black">Your Forms</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {forms.map((form) => (
          <Card
            key={form._id}
            className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-gray-200 decorative-corner"
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg font-medium text-black mb-1">{form.title}</CardTitle>
                  <p className="text-sm text-gray-500 line-clamp-2">{form.description || "No description"}</p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-gray-600 hover:text-black hover:bg-gray-50"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-white border-gray-200 shadow-lg">
                    <DropdownMenuItem asChild className="text-black hover:bg-gray-50">
                      <Link href={`/forms/${form._id}/analytics`}>
                        <BarChart3 className="mr-2 h-4 w-4" />
                        Analytics
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="text-black hover:bg-gray-50">
                      <Link href={`/forms/${form._id}/responses`}>
                        <Users className="mr-2 h-4 w-4" />
                        Responses
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="text-black hover:bg-gray-50">
                      <Link href={`/forms/${form._id}/preview`}>
                        <Eye className="mr-2 h-4 w-4" />
                        Preview
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="text-black hover:bg-gray-50">
                      <Link href={`/forms/${form._id}/edit`}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-black hover:bg-gray-50">
                      <Share className="mr-2 h-4 w-4" />
                      Share
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-black hover:bg-gray-50">
                      <Copy className="mr-2 h-4 w-4" />
                      Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600 hover:bg-red-50" onClick={() => handleDelete(form._id!)}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-3">
                <Badge
                  variant={form.isPublished ? "default" : "secondary"}
                  className={
                    form.isPublished
                      ? "bg-green-100 text-green-800 border-green-200"
                      : "bg-gray-100 text-gray-800 border-gray-200"
                  }
                >
                  {form.isPublished ? "Published" : "Draft"}
                </Badge>
                <span className="text-xs text-gray-500">{new Date(form.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>{form.fields.length} fields</span>
                <span>{form.stats?.totalResponses || 0} responses</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

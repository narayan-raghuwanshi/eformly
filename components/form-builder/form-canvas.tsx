"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  ChevronUp,
  ChevronDown,
  Trash2,
  GripVertical,
  Type,
  AlignLeft,
  CheckSquare,
  Circle,
  Mail,
  Hash,
  Calendar,
  Upload,
  Star,
  List,
  Plus,
  Sparkles,
} from "lucide-react"
import type { Form, FormField } from "@/types"

interface FormCanvasProps {
  form: Form
  selectedFieldId: string | null
  setSelectedFieldId: (id: string | null) => void
  updateField: (fieldId: string, updates: Partial<FormField>) => void
  deleteField: (fieldId: string) => void
  moveField: (fieldId: string, direction: "up" | "down") => void
}

const fieldIcons = {
  text: Type,
  textarea: AlignLeft,
  email: Mail,
  number: Hash,
  date: Calendar,
  select: List,
  radio: Circle,
  checkbox: CheckSquare,
  file: Upload,
  rating: Star,
}

export function FormCanvas({ form, selectedFieldId, setSelectedFieldId, deleteField, moveField }: FormCanvasProps) {
  if (form.fields.length === 0) {
    return (
      <div className="flex-1 bg-gradient-to-br from-gray-50 to-white flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center shadow-inner">
            <Sparkles className="w-16 h-16 text-gray-400" />
          </div>
          <h3 className="text-2xl font-semibold text-black mb-3">Start Building Your Form</h3>
          <p className="text-gray-600 mb-6 leading-relaxed">
            Add fields from the sidebar to create your perfect form. Choose from text inputs, dropdowns, checkboxes, and
            more.
          </p>
          <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
            <Plus className="w-4 h-4" />
            <span>Click any field type to get started</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 bg-gradient-to-br from-gray-50 to-white overflow-y-auto">
      <div className="max-w-3xl mx-auto p-8">
        {/* Form Header */}
        <div className="mb-12 text-center">
          <div className="inline-flex items-center space-x-2 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-200 mb-6">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-gray-700">Form Builder</span>
          </div>
          <h1 className="text-4xl font-bold text-black mb-3">{form.title}</h1>
          {form.description && <p className="text-xl text-gray-600 max-w-2xl mx-auto">{form.description}</p>}
        </div>

        {/* Fields */}
        <div className="space-y-6">
          {form.fields
            .sort((a, b) => a.order - b.order)
            .map((field, index) => {
              const Icon = fieldIcons[field.type]
              const isSelected = selectedFieldId === field.id

              return (
                <Card
                  key={field.id}
                  className={`cursor-pointer transition-all duration-200 bg-white border-2 group hover:shadow-lg ${
                    isSelected
                      ? "ring-2 ring-black ring-offset-2 shadow-xl border-black"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => setSelectedFieldId(field.id)}
                >
                  <CardContent className="p-8">
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center space-x-4 flex-1">
                        <div className="flex items-center space-x-3">
                          <div
                            className={`p-2 rounded-lg transition-colors ${
                              isSelected ? "bg-black text-white" : "bg-gray-100 text-gray-600 group-hover:bg-gray-200"
                            }`}
                          >
                            <GripVertical className="w-4 h-4" />
                          </div>
                          <div
                            className={`p-3 rounded-xl transition-colors ${
                              isSelected ? "bg-black text-white" : "bg-gray-100 text-gray-700 group-hover:bg-gray-200"
                            }`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-lg font-semibold text-black">{field.label}</h3>
                            {field.required && (
                              <Badge className="bg-red-100 text-red-800 border-red-200 text-xs">Required</Badge>
                            )}
                            <Badge variant="outline" className="text-xs border-gray-300 text-gray-600">
                              {field.type}
                            </Badge>
                          </div>
                          {field.placeholder && <p className="text-sm text-gray-500 italic">"{field.placeholder}"</p>}
                        </div>
                      </div>

                      {isSelected && (
                        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              moveField(field.id, "up")
                            }}
                            disabled={index === 0}
                            className="text-gray-600 hover:text-black hover:bg-gray-100 p-2"
                          >
                            <ChevronUp className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              moveField(field.id, "down")
                            }}
                            disabled={index === form.fields.length - 1}
                            className="text-gray-600 hover:text-black hover:bg-gray-100 p-2"
                          >
                            <ChevronDown className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              deleteField(field.id)
                            }}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 p-2"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>

                    <div className="ml-16">
                      <FieldPreview field={field} isSelected={isSelected} />
                    </div>
                  </CardContent>
                </Card>
              )
            })}
        </div>

        {/* Add Field Hint */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center space-x-2 text-gray-500 bg-white px-4 py-3 rounded-full shadow-sm border border-gray-200">
            <Plus className="w-4 h-4" />
            <span className="text-sm">Add more fields from the sidebar</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function FieldPreview({ field, isSelected }: { field: FormField; isSelected: boolean }) {
  const baseClasses = `transition-all duration-200 ${isSelected ? "border-black shadow-sm" : "border-gray-300"}`

  switch (field.type) {
    case "text":
    case "email":
      return <div className={`w-full h-12 border rounded-lg bg-gray-50 ${baseClasses}`} />

    case "textarea":
      return <div className={`w-full h-32 border rounded-lg bg-gray-50 ${baseClasses}`} />

    case "number":
      return <div className={`w-48 h-12 border rounded-lg bg-gray-50 ${baseClasses}`} />

    case "date":
      return <div className={`w-56 h-12 border rounded-lg bg-gray-50 ${baseClasses}`} />

    case "select":
      return (
        <div
          className={`w-full h-12 border rounded-lg bg-gray-50 flex items-center justify-between px-4 ${baseClasses}`}
        >
          <span className="text-sm text-gray-500">Select an option</span>
          <ChevronDown className="w-4 h-4 text-gray-400" />
        </div>
      )

    case "radio":
      return (
        <div className="space-y-3">
          {field.options?.slice(0, 3).map((option, index) => (
            <div key={index} className="flex items-center space-x-3">
              <div className={`w-5 h-5 border rounded-full ${isSelected ? "border-black" : "border-gray-300"}`} />
              <span className="text-sm text-gray-700">{option}</span>
            </div>
          ))}
          {field.options && field.options.length > 3 && (
            <div className="text-xs text-gray-500 ml-8">+{field.options.length - 3} more options</div>
          )}
        </div>
      )

    case "checkbox":
      return (
        <div className="space-y-3">
          {field.options?.slice(0, 3).map((option, index) => (
            <div key={index} className="flex items-center space-x-3">
              <div className={`w-5 h-5 border rounded ${isSelected ? "border-black" : "border-gray-300"}`} />
              <span className="text-sm text-gray-700">{option}</span>
            </div>
          ))}
          {field.options && field.options.length > 3 && (
            <div className="text-xs text-gray-500 ml-8">+{field.options.length - 3} more options</div>
          )}
        </div>
      )

    case "rating":
      return (
        <div className="flex space-x-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} className={`w-8 h-8 ${isSelected ? "text-yellow-400" : "text-gray-300"}`} />
          ))}
        </div>
      )

    case "file":
      return (
        <div
          className={`w-full h-40 border-2 border-dashed rounded-xl bg-gray-50 flex items-center justify-center ${
            isSelected ? "border-black" : "border-gray-300"
          }`}
        >
          <div className="text-center">
            <Upload className={`w-10 h-10 mx-auto mb-3 ${isSelected ? "text-black" : "text-gray-400"}`} />
            <span className="text-sm text-gray-600">Click to upload or drag and drop</span>
          </div>
        </div>
      )

    default:
      return <div className={`w-full h-12 border rounded-lg bg-gray-50 ${baseClasses}`} />
  }
}

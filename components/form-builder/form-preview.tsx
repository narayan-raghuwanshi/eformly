"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChevronLeft, ChevronRight, Star } from "lucide-react"
import type { Form } from "@/types"

interface FormPreviewProps {
  form: Form
}

export function FormPreview({ form }: FormPreviewProps) {
  const [currentFieldIndex, setCurrentFieldIndex] = useState(0)
  const [responses, setResponses] = useState<Record<string, any>>({})

  const isMultiStep = form.settings.layout === "multi-step"
  const sortedFields = form.fields.sort((a, b) => a.order - b.order)
  const currentField = isMultiStep ? sortedFields[currentFieldIndex] : null

  const handleNext = () => {
    if (currentFieldIndex < sortedFields.length - 1) {
      setCurrentFieldIndex(currentFieldIndex + 1)
    }
  }

  const handlePrevious = () => {
    if (currentFieldIndex > 0) {
      setCurrentFieldIndex(currentFieldIndex - 1)
    }
  }

  const updateResponse = (fieldId: string, value: any) => {
    setResponses((prev) => ({ ...prev, [fieldId]: value }))
  }

  if (sortedFields.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h3 className="text-xl font-medium text-black mb-2">No fields to preview</h3>
          <p className="text-gray-500">Add some fields to see the preview</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 bg-gray-50 overflow-y-auto">
      <div className="max-w-2xl mx-auto p-8">
        {/* Form Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-black mb-4">{form.title}</h1>
          {form.description && <p className="text-gray-600 mb-6">{form.description}</p>}

          {isMultiStep && (
            <div className="mb-6">
              <div className="flex justify-between text-sm text-gray-500 mb-2">
                <span>
                  Question {currentFieldIndex + 1} of {sortedFields.length}
                </span>
                <span>{Math.round(((currentFieldIndex + 1) / sortedFields.length) * 100)}% complete</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-black h-2 rounded-full transition-all duration-300"
                  style={{ width: `${((currentFieldIndex + 1) / sortedFields.length) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Form Content */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          {isMultiStep ? (
            // Multi-step form - show one field at a time
            currentField && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-medium text-black mb-2">
                    {currentField.label}
                    {currentField.required && <span className="text-red-500 ml-1">*</span>}
                  </h2>
                  {currentField.placeholder && <p className="text-gray-600 mb-4">{currentField.placeholder}</p>}
                </div>

                <FieldInput
                  field={currentField}
                  value={responses[currentField.id]}
                  onChange={(value) => updateResponse(currentField.id, value)}
                />

                <div className="flex justify-between pt-6">
                  <Button
                    variant="outline"
                    onClick={handlePrevious}
                    disabled={currentFieldIndex === 0}
                    className="border-gray-300 text-black hover:bg-gray-50 bg-transparent"
                  >
                    <ChevronLeft className="w-4 h-4 mr-2" />
                    Previous
                  </Button>

                  {currentFieldIndex === sortedFields.length - 1 ? (
                    <Button className="bg-black hover:bg-gray-800">Submit</Button>
                  ) : (
                    <Button onClick={handleNext} className="bg-black hover:bg-gray-800">
                      Next
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </div>
              </div>
            )
          ) : (
            // Single page form - show all fields
            <div className="space-y-8">
              {sortedFields.map((field) => (
                <div key={field.id}>
                  <h3 className="text-lg font-medium text-black mb-2">
                    {field.label}
                    {field.required && <span className="text-red-500 ml-1">*</span>}
                  </h3>
                  {field.placeholder && <p className="text-gray-600 mb-4">{field.placeholder}</p>}
                  <FieldInput
                    field={field}
                    value={responses[field.id]}
                    onChange={(value) => updateResponse(field.id, value)}
                  />
                </div>
              ))}

              <div className="pt-6">
                <Button className="w-full bg-black hover:bg-gray-800">Submit</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function FieldInput({
  field,
  value,
  onChange,
}: {
  field: any
  value: any
  onChange: (value: any) => void
}) {
  switch (field.type) {
    case "text":
    case "email":
      return (
        <Input
          type={field.type === "email" ? "email" : "text"}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder || "Your answer"}
          required={field.required}
          className="border-gray-300"
        />
      )

    case "textarea":
      return (
        <Textarea
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder || "Your answer"}
          rows={4}
          required={field.required}
          className="border-gray-300"
        />
      )

    case "number":
      return (
        <Input
          type="number"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder || "Your answer"}
          min={field.validation?.min}
          max={field.validation?.max}
          required={field.required}
          className="border-gray-300"
        />
      )

    case "date":
      return (
        <Input
          type="date"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          required={field.required}
          className="border-gray-300"
        />
      )

    case "select":
      return (
        <Select value={value} onValueChange={onChange} required={field.required}>
          <SelectTrigger className="border-gray-300">
            <SelectValue placeholder="Select an option" />
          </SelectTrigger>
          <SelectContent className="bg-white border-gray-200">
            {field.options?.map((option: string, index: number) => (
              <SelectItem key={index} value={option} className="text-black hover:bg-gray-50">
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )

    case "radio":
      return (
        <RadioGroup value={value} onValueChange={onChange} required={field.required}>
          {field.options?.map((option: string, index: number) => (
            <div key={index} className="flex items-center space-x-2">
              <RadioGroupItem value={option} id={`${field.id}-${index}`} />
              <Label htmlFor={`${field.id}-${index}`} className="text-black">
                {option}
              </Label>
            </div>
          ))}
        </RadioGroup>
      )

    case "checkbox":
      return (
        <div className="space-y-2">
          {field.options?.map((option: string, index: number) => (
            <div key={index} className="flex items-center space-x-2">
              <Checkbox
                id={`${field.id}-${index}`}
                checked={(value || []).includes(option)}
                onCheckedChange={(checked) => {
                  const currentValues = value || []
                  if (checked) {
                    onChange([...currentValues, option])
                  } else {
                    onChange(currentValues.filter((v: string) => v !== option))
                  }
                }}
              />
              <Label htmlFor={`${field.id}-${index}`} className="text-black">
                {option}
              </Label>
            </div>
          ))}
        </div>
      )

    case "rating":
      return (
        <div className="flex space-x-1">
          {[1, 2, 3, 4, 5].map((rating) => (
            <button key={rating} type="button" onClick={() => onChange(rating)} className="p-1">
              <Star className={`w-8 h-8 ${value >= rating ? "text-yellow-400 fill-current" : "text-gray-300"}`} />
            </button>
          ))}
        </div>
      )

    case "file":
      return (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <input
            type="file"
            onChange={(e) => onChange(e.target.files?.[0])}
            className="hidden"
            id={`file-${field.id}`}
            required={field.required}
          />
          <Label htmlFor={`file-${field.id}`} className="cursor-pointer text-black hover:text-gray-700">
            Click to upload or drag and drop
          </Label>
        </div>
      )

    default:
      return (
        <Input
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder || "Your answer"}
          required={field.required}
          className="border-gray-300"
        />
      )
  }
}

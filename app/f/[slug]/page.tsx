"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { ChevronLeft, ChevronRight, Star, CheckCircle, Loader2 } from "lucide-react"
import type { Form } from "@/types"
import { toast } from "@/components/ui/use-toast"

export default function PublicFormPage() {
  const params = useParams()
  const [form, setForm] = useState<Form | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [currentFieldIndex, setCurrentFieldIndex] = useState(0)
  const [responses, setResponses] = useState<Record<string, any>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (params.slug) {
      fetchForm()
    }
  }, [params.slug])

  const fetchForm = async () => {
    try {
      const response = await fetch(`/api/forms/public/${params.slug}`)
      if (response.ok) {
        const data = await response.json()
        setForm(data)
      } else {
        console.error("Failed to fetch form")
      }
    } catch (error) {
      console.error("Error fetching form:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const updateResponse = (fieldId: string, value: any) => {
    setResponses((prev) => ({ ...prev, [fieldId]: value }))
    // Clear error when user starts typing
    if (errors[fieldId]) {
      setErrors((prev) => ({ ...prev, [fieldId]: "" }))
    }
  }

  const validateField = (field: any) => {
    if (field.required && (!responses[field.id] || responses[field.id] === "")) {
      return "This field is required"
    }
    return ""
  }

  const handleNext = () => {
    if (!form) return

    const currentField = form.fields.sort((a, b) => a.order - b.order)[currentFieldIndex]
    const error = validateField(currentField)

    if (error) {
      setErrors((prev) => ({ ...prev, [currentField.id]: error }))
      return
    }

    if (currentFieldIndex < form.fields.length - 1) {
      setCurrentFieldIndex(currentFieldIndex + 1)
    }
  }

  const handlePrevious = () => {
    if (currentFieldIndex > 0) {
      setCurrentFieldIndex(currentFieldIndex - 1)
    }
  }

  const handleSubmit = async () => {
    if (!form) return

    // Validate all required fields
    const newErrors: Record<string, string> = {}
    form.fields.forEach((field) => {
      const error = validateField(field)
      if (error) {
        newErrors[field.id] = error
      }
    })

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      toast({
        title: "Please complete required fields",
        description: "Some required fields are missing. Please fill them out to continue.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/forms/${form._id}/responses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ responses }),
      })

      if (response.ok) {
        setIsSubmitted(true)
        toast({
          title: "Response submitted successfully!",
          description: "Thank you for your submission. Your response has been recorded.",
        })
      } else {
        throw new Error("Failed to submit form")
      }
    } catch (error) {
      console.error("Error submitting form:", error)
      toast({
        title: "Submission failed",
        description: "There was an error submitting your response. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-public-form-pattern"></div>
        <div className="text-center relative z-10">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-black" />
          <p className="text-gray-600">Loading form...</p>
        </div>
      </div>
    )
  }

  if (!form) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-public-form-pattern"></div>
        <div className="text-center relative z-10">
          <h1 className="text-2xl font-bold text-black mb-2">Form not found</h1>
          <p className="text-gray-600">The form you're looking for doesn't exist or has been unpublished.</p>
        </div>
      </div>
    )
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-public-form-pattern"></div>
        <div className="floating-element top-20 left-20 text-black animate-float">
          <div className="floating-circle" style={{ width: "80px", height: "80px" }}></div>
        </div>
        <div className="floating-element bottom-20 right-20 text-black animate-float-delayed">
          <div className="floating-square" style={{ width: "50px", height: "50px" }}></div>
        </div>
        <Card className="w-full max-w-md bg-white/90 backdrop-blur-sm border-gray-200 relative z-10">
          <CardContent className="p-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-black mb-2">Thank you!</h1>
            <p className="text-gray-600">Your response has been submitted successfully.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const sortedFields = form.fields.sort((a, b) => a.order - b.order)
  const isMultiStep = form.settings.layout === "multi-step"
  const currentField = isMultiStep ? sortedFields[currentFieldIndex] : null

  return (
    <div className="min-h-screen bg-gray-50 relative overflow-hidden">
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 bg-public-form-pattern"></div>

      {/* Floating Decorative Elements */}
      <div className="floating-element top-16 right-16 text-black animate-float-slow">
        <div className="floating-circle" style={{ width: "120px", height: "120px" }}></div>
      </div>
      <div className="floating-element bottom-32 left-16 text-black animate-float-delayed">
        <div className="floating-square" style={{ width: "70px", height: "70px" }}></div>
      </div>

      <div className="max-w-2xl mx-auto p-8 relative z-10">
        {/* Form Header */}
        <div className="mb-8 text-center">
          <div className="decorative-line">
            <h1 className="text-3xl font-bold text-black mb-4">{form.title}</h1>
          </div>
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
        <Card className="bg-white/90 backdrop-blur-sm border-gray-200 decorative-corner shadow-lg">
          <CardContent className="p-8">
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
                    error={errors[currentField.id]}
                  />

                  <div className="flex justify-between pt-6">
                    <Button
                      variant="outline"
                      onClick={handlePrevious}
                      disabled={currentFieldIndex === 0}
                      className="border-gray-300 text-black hover:bg-gray-50 bg-transparent transition-all"
                    >
                      <ChevronLeft className="w-4 h-4 mr-2" />
                      Previous
                    </Button>

                    {currentFieldIndex === sortedFields.length - 1 ? (
                      <Button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="bg-black hover:bg-gray-800 transition-all"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          "Submit"
                        )}
                      </Button>
                    ) : (
                      <Button onClick={handleNext} className="bg-black hover:bg-gray-800 transition-all">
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
                      error={errors[field.id]}
                    />
                  </div>
                ))}

                <div className="pt-6">
                  <Button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="w-full bg-black hover:bg-gray-800 transition-all"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit"
                    )}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function FieldInput({
  field,
  value,
  onChange,
  error,
}: {
  field: any
  value: any
  onChange: (value: any) => void
  error?: string
}) {
  const inputClasses = `border-gray-300 transition-all ${error ? "border-red-500 focus:border-red-500 focus:ring-red-500" : ""}`

  switch (field.type) {
    case "text":
    case "email":
      return (
        <div>
          <Input
            type={field.type === "email" ? "email" : "text"}
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder || "Your answer"}
            required={field.required}
            className={inputClasses}
          />
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>
      )

    case "textarea":
      return (
        <div>
          <Textarea
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder || "Your answer"}
            rows={4}
            required={field.required}
            className={inputClasses}
          />
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>
      )

    case "number":
      return (
        <div>
          <Input
            type="number"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder || "Your answer"}
            min={field.validation?.min}
            max={field.validation?.max}
            required={field.required}
            className={inputClasses}
          />
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>
      )

    case "date":
      return (
        <div>
          <Input
            type="date"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            required={field.required}
            className={inputClasses}
          />
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>
      )

    case "select":
      return (
        <div>
          <Select value={value} onValueChange={onChange} required={field.required}>
            <SelectTrigger className={inputClasses}>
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
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>
      )

    case "radio":
      return (
        <div>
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
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>
      )

    case "checkbox":
      return (
        <div>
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
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>
      )

    case "rating":
      return (
        <div>
          <div className="flex space-x-1">
            {[1, 2, 3, 4, 5].map((rating) => (
              <button
                key={rating}
                type="button"
                onClick={() => onChange(rating)}
                className="p-1 transition-transform hover:scale-110"
              >
                <Star className={`w-8 h-8 ${value >= rating ? "text-yellow-400 fill-current" : "text-gray-300"}`} />
              </button>
            ))}
          </div>
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>
      )

    case "file":
      return (
        <div>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center transition-colors hover:border-gray-400">
            <input
              type="file"
              onChange={(e) => onChange(e.target.files?.[0])}
              className="hidden"
              id={`file-${field.id}`}
              required={field.required}
            />
            <Label
              htmlFor={`file-${field.id}`}
              className="cursor-pointer text-black hover:text-gray-700 transition-colors"
            >
              Click to upload or drag and drop
            </Label>
          </div>
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>
      )

    default:
      return (
        <div>
          <Input
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder || "Your answer"}
            required={field.required}
            className={inputClasses}
          />
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>
      )
  }
}

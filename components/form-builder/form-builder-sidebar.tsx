"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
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
  Trash2,
  ArrowLeft,
} from "lucide-react"
import type { Form, FormField } from "@/types"

interface FormBuilderSidebarProps {
  onAddField: (type: FormField["type"]) => void
  selectedFieldId: string | null
  form: Form
  updateField: (fieldId: string, updates: Partial<FormField>) => void
}

const fieldTypes = [
  { type: "text" as const, label: "Short Text", icon: Type, description: "Single line text input" },
  { type: "textarea" as const, label: "Long Text", icon: AlignLeft, description: "Multi-line text area" },
  { type: "email" as const, label: "Email", icon: Mail, description: "Email address input" },
  { type: "number" as const, label: "Number", icon: Hash, description: "Numeric input field" },
  { type: "date" as const, label: "Date", icon: Calendar, description: "Date picker" },
  { type: "select" as const, label: "Dropdown", icon: List, description: "Select from options" },
  { type: "radio" as const, label: "Multiple Choice", icon: Circle, description: "Single selection from options" },
  { type: "checkbox" as const, label: "Checkboxes", icon: CheckSquare, description: "Multiple selections" },
  { type: "file" as const, label: "File Upload", icon: Upload, description: "File attachment" },
  { type: "rating" as const, label: "Rating", icon: Star, description: "Star rating scale" },
]

export function FormBuilderSidebar({ onAddField, selectedFieldId, form, updateField }: FormBuilderSidebarProps) {
  // Handle case when form or form.fields is not yet loaded
  if (!form || !form.fields) {
    return (
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
        </div>
      </div>
    )
  }

  const selectedField = selectedFieldId ? form.fields.find((f) => f.id === selectedFieldId) : null

  const addOption = () => {
    if (!selectedField || !selectedField.options) return

    const newOptions = [...selectedField.options, `Option ${selectedField.options.length + 1}`]
    updateField(selectedField.id, { options: newOptions })

    // Removed toast - too frequent and not critical
  }

  const updateOption = (index: number, value: string) => {
    if (!selectedField || !selectedField.options) return

    const newOptions = [...selectedField.options]
    newOptions[index] = value
    updateField(selectedField.id, { options: newOptions })
  }

  const removeOption = (index: number) => {
    if (!selectedField || !selectedField.options || selectedField.options.length <= 1) return

    const newOptions = selectedField.options.filter((_, i) => i !== index)
    updateField(selectedField.id, { options: newOptions })

    // Removed toast - visual feedback is sufficient
  }

  const handleBackToFields = () => {
    // Call updateField with empty updates to signal back button click
    if (selectedField) {
      updateField(selectedField.id, {})
    }
  }

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
      <ScrollArea className="flex-1">
        <div className="p-6 space-y-6">
          {!selectedField ? (
            <div>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-black mb-2">Add Fields</h2>
                <p className="text-sm text-gray-600">Choose a field type to add to your form</p>
              </div>

              <div className="space-y-3">
                {fieldTypes.map((fieldType) => (
                  <Card
                    key={fieldType.type}
                    className="cursor-pointer transition-all hover:shadow-md hover:border-gray-300 border-gray-200 bg-white"
                    onClick={() => onAddField(fieldType.type)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <fieldType.icon className="w-5 h-5 text-gray-700" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-black text-sm">{fieldType.label}</h3>
                          <p className="text-xs text-gray-500 mt-1">{fieldType.description}</p>
                        </div>
                        <Plus className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center space-x-2 mb-6">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleBackToFields}
                  className="p-1 h-auto text-gray-600 hover:text-black hover:bg-gray-50"
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                <div>
                  <h2 className="text-xl font-semibold text-black">Field Settings</h2>
                  <p className="text-sm text-gray-600">Configure your field properties</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <Label htmlFor="field-label" className="text-sm font-medium text-black">
                    Field Label
                  </Label>
                  <Input
                    id="field-label"
                    value={selectedField.label}
                    onChange={(e) => updateField(selectedField.id, { label: e.target.value })}
                    placeholder="Enter field label"
                    className="mt-2 border-gray-300"
                  />
                </div>

                {selectedField.type !== "file" && selectedField.type !== "rating" && (
                  <div>
                    <Label htmlFor="field-placeholder" className="text-sm font-medium text-black">
                      Placeholder Text
                    </Label>
                    <Input
                      id="field-placeholder"
                      value={selectedField.placeholder || ""}
                      onChange={(e) => updateField(selectedField.id, { placeholder: e.target.value })}
                      placeholder="Enter placeholder text"
                      className="mt-2 border-gray-300"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <Label htmlFor="required" className="text-sm font-medium text-black">
                      Required Field
                    </Label>
                    <p className="text-xs text-gray-500 mt-1">Users must fill this field</p>
                  </div>
                  <Switch
                    id="required"
                    checked={selectedField.required}
                    onCheckedChange={(checked) => updateField(selectedField.id, { required: checked })}
                  />
                </div>

                {(selectedField.type === "select" ||
                  selectedField.type === "radio" ||
                  selectedField.type === "checkbox") && (
                  <div>
                    <Label className="text-sm font-medium text-black">Options</Label>
                    <div className="space-y-3 mt-3">
                      {selectedField.options?.map((option, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <div className="flex-1">
                            <Input
                              value={option}
                              onChange={(e) => updateOption(index, e.target.value)}
                              placeholder={`Option ${index + 1}`}
                              className="border-gray-300"
                            />
                          </div>
                          {selectedField.options!.length > 1 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeOption(index)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 p-2"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={addOption}
                        className="w-full bg-transparent border-gray-300 text-black hover:bg-gray-50"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Option
                      </Button>
                    </div>
                  </div>
                )}

                {selectedField.type === "number" && (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="min-value" className="text-sm font-medium text-black">
                        Minimum Value
                      </Label>
                      <Input
                        id="min-value"
                        type="number"
                        value={selectedField.validation?.min || ""}
                        onChange={(e) =>
                          updateField(selectedField.id, {
                            validation: {
                              ...selectedField.validation,
                              min: e.target.value ? Number(e.target.value) : undefined,
                            },
                          })
                        }
                        placeholder="No minimum"
                        className="mt-2 border-gray-300"
                      />
                    </div>
                    <div>
                      <Label htmlFor="max-value" className="text-sm font-medium text-black">
                        Maximum Value
                      </Label>
                      <Input
                        id="max-value"
                        type="number"
                        value={selectedField.validation?.max || ""}
                        onChange={(e) =>
                          updateField(selectedField.id, {
                            validation: {
                              ...selectedField.validation,
                              max: e.target.value ? Number(e.target.value) : undefined,
                            },
                          })
                        }
                        placeholder="No maximum"
                        className="mt-2 border-gray-300"
                      />
                    </div>
                  </div>
                )}

                {(selectedField.type === "text" || selectedField.type === "textarea") && (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="min-length" className="text-sm font-medium text-black">
                        Minimum Length
                      </Label>
                      <Input
                        id="min-length"
                        type="number"
                        value={selectedField.validation?.min || ""}
                        onChange={(e) =>
                          updateField(selectedField.id, {
                            validation: {
                              ...selectedField.validation,
                              min: e.target.value ? Number(e.target.value) : undefined,
                            },
                          })
                        }
                        placeholder="No minimum"
                        className="mt-2 border-gray-300"
                      />
                    </div>
                    <div>
                      <Label htmlFor="max-length" className="text-sm font-medium text-black">
                        Maximum Length
                      </Label>
                      <Input
                        id="max-length"
                        type="number"
                        value={selectedField.validation?.max || ""}
                        onChange={(e) =>
                          updateField(selectedField.id, {
                            validation: {
                              ...selectedField.validation,
                              max: e.target.value ? Number(e.target.value) : undefined,
                            },
                          })
                        }
                        placeholder="No maximum"
                        className="mt-2 border-gray-300"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

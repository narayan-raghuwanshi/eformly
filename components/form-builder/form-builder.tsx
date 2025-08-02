"use client"

import { useState, useEffect, useRef } from "react"
import { FormBuilderHeader } from "./form-builder-header"
import { FormBuilderSidebar } from "./form-builder-sidebar"
import { FormCanvas } from "./form-canvas"
import { FormPreview } from "./form-preview"
import type { Form, FormField } from "@/types"
import { toast } from "@/components/ui/use-toast"

interface FormBuilderProps {
  form: Form
}

export function FormBuilder({ form: initialForm }: FormBuilderProps) {
  const [form, setForm] = useState<Form>(initialForm)
  const [activeView, setActiveView] = useState<"builder" | "preview">("builder")
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "unsaved">("saved")
  const [lastSavedTime, setLastSavedTime] = useState<Date>(new Date())

  const saveTimeoutRef = useRef<NodeJS.Timeout>()
  const lastToastTimeRef = useRef<number>(0)
  const initialFormRef = useRef<string>(JSON.stringify(initialForm))

  // Auto-save functionality with improved UX
  useEffect(() => {
    const currentFormString = JSON.stringify(form)

    // Don't autosave if form hasn't actually changed from initial state
    if (currentFormString === initialFormRef.current) {
      return
    }

    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }

    // Set status to unsaved immediately
    setSaveStatus("unsaved")

    // Set up new save timeout
    saveTimeoutRef.current = setTimeout(async () => {
      await performAutoSave()
    }, 1500) // Reduced to 1.5 seconds for better responsiveness

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
    }
  }, [form])

  const performAutoSave = async () => {
    setSaveStatus("saving")
    setIsSaving(true)

    try {
      const response = await fetch(`/api/forms/${form._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })

      if (!response.ok) {
        throw new Error("Failed to save form")
      }

      setSaveStatus("saved")
      setLastSavedTime(new Date())

      // Only show autosave toast very occasionally (every 2 minutes) for reassurance
      const now = Date.now()
      const timeSinceLastToast = now - lastToastTimeRef.current

      if (timeSinceLastToast > 120000) {
        // 2 minutes instead of 30 seconds
        toast({
          title: "Changes saved",
          description: "Your form has been automatically saved.",
        })
        lastToastTimeRef.current = now
      }
    } catch (error) {
      console.error("Error saving form:", error)
      setSaveStatus("unsaved")

      // Keep error toasts - these are critical
      toast({
        title: "Failed to save changes",
        description: "Your changes couldn't be saved. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const addField = (type: FormField["type"]) => {
    const newField: FormField = {
      id: `field-${Date.now()}`,
      type,
      label: `New ${type} field`,
      placeholder: "",
      required: false,
      order: form.fields.length,
    }

    if (type === "select" || type === "radio" || type === "checkbox") {
      newField.options = ["Option 1"]
    }

    setForm((prev) => ({
      ...prev,
      fields: [...prev.fields, newField],
    }))

    setSelectedFieldId(newField.id)

    // Removed toast - too frequent and not critical
  }

  const updateField = (fieldId: string, updates: Partial<FormField>) => {
    // If this is called from the back button (empty updates), clear selection
    if (Object.keys(updates).length === 0) {
      setSelectedFieldId(null)
      return
    }

    setForm((prev) => ({
      ...prev,
      fields: prev.fields.map((field) => (field.id === fieldId ? { ...field, ...updates } : field)),
    }))
  }

  const deleteField = (fieldId: string) => {
    const fieldToDelete = form.fields.find((f) => f.id === fieldId)

    setForm((prev) => ({
      ...prev,
      fields: prev.fields.filter((field) => field.id !== fieldId),
    }))
    setSelectedFieldId(null)

    // Removed toast - visual feedback is sufficient
  }

  const moveField = (fieldId: string, direction: "up" | "down") => {
    setForm((prev) => {
      const fields = [...prev.fields]
      const index = fields.findIndex((field) => field.id === fieldId)

      if (direction === "up" && index > 0) {
        ;[fields[index], fields[index - 1]] = [fields[index - 1], fields[index]]
      } else if (direction === "down" && index < fields.length - 1) {
        ;[fields[index], fields[index + 1]] = [fields[index + 1], fields[index]]
      }

      // Update order values
      fields.forEach((field, idx) => {
        field.order = idx
      })

      return { ...prev, fields }
    })
  }

  const manualSave = async () => {
    setSaveStatus("saving")
    setIsSaving(true)

    try {
      const response = await fetch(`/api/forms/${form._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })

      if (!response.ok) {
        throw new Error("Failed to save form")
      }

      setSaveStatus("saved")
      setLastSavedTime(new Date())

      // Always show toast for manual saves
      toast({
        title: "Form saved successfully!",
        description: "Your changes have been saved.",
      })
    } catch (error) {
      console.error("Error saving form:", error)
      setSaveStatus("unsaved")
      toast({
        title: "Failed to save form",
        description: "Please try again. If the problem persists, contact support.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 relative overflow-hidden">
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 bg-form-builder-pattern"></div>

      {/* Floating Decorative Elements */}
      <div className="floating-element top-20 right-10 text-black animate-float-slow">
        <div className="floating-circle" style={{ width: "100px", height: "100px" }}></div>
      </div>
      <div className="floating-element bottom-32 left-20 text-black animate-float-delayed">
        <div className="floating-square" style={{ width: "60px", height: "60px" }}></div>
      </div>

      <div className="h-screen flex flex-col relative z-10">
        <FormBuilderHeader
          form={form}
          setForm={setForm}
          activeView={activeView}
          setActiveView={setActiveView}
          onSave={manualSave}
          isSaving={isSaving}
          saveStatus={saveStatus}
          lastSavedTime={lastSavedTime}
        />

        <div className="flex-1 flex overflow-hidden">
          {activeView === "builder" ? (
            <>
              <FormBuilderSidebar
                onAddField={addField}
                selectedFieldId={selectedFieldId}
                form={form}
                updateField={updateField}
              />
              <FormCanvas
                form={form}
                selectedFieldId={selectedFieldId}
                setSelectedFieldId={setSelectedFieldId}
                updateField={updateField}
                deleteField={deleteField}
                moveField={moveField}
              />
            </>
          ) : (
            <FormPreview form={form} />
          )}
        </div>
      </div>
    </div>
  )
}

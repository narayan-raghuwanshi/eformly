"use client"

import type React from "react"
import { toast } from "@/components/ui/use-toast"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Plus } from "lucide-react"
import type { Form } from "@/types"

interface CreateFormDialogProps {
  onFormCreated: (form: Form) => void
}

export function CreateFormDialog({ onFormCreated }: CreateFormDialogProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    template: "single-page" as "single-page" | "multi-step",
  })
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch("/api/forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const newForm = await response.json()
        onFormCreated(newForm)
        setOpen(false)
        setFormData({ title: "", description: "", template: "single-page" })

        // Keep this toast - form creation is important
        toast({
          title: "Form created successfully!",
          description: `${newForm.title} is ready for editing.`,
        })

        router.push(`/forms/${newForm._id}/edit`)
      } else {
        throw new Error("Failed to create form")
      }
    } catch (error) {
      console.error("Error creating form:", error)
      toast({
        title: "Failed to create form",
        description: "Please try again. Check your connection and try once more.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-black hover:bg-gray-800">
          <Plus className="w-4 h-4 mr-2" />
          Create Form
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-white border-gray-200">
        <DialogHeader>
          <DialogTitle className="text-black">Create New Form</DialogTitle>
          <DialogDescription className="text-gray-600">
            Start building your form by giving it a name and choosing a template.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title" className="text-black">
              Form Title
            </Label>
            <Input
              id="title"
              placeholder="Enter form title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              className="border-gray-300"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="text-black">
              Description (Optional)
            </Label>
            <Textarea
              id="description"
              placeholder="Describe what this form is for"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="border-gray-300"
            />
          </div>
          <div className="space-y-3">
            <Label className="text-black">Template</Label>
            <RadioGroup
              value={formData.template}
              onValueChange={(value) => setFormData({ ...formData, template: value as "single-page" | "multi-step" })}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="single-page" id="single-page" />
                <Label htmlFor="single-page" className="text-black">
                  Single Page - All fields on one page
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="multi-step" id="multi-step" />
                <Label htmlFor="multi-step" className="text-black">
                  Multi-Step - One field per page
                </Label>
              </div>
            </RadioGroup>
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="border-gray-300 text-black hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} className="bg-black hover:bg-gray-800">
              {isLoading ? "Creating..." : "Create Form"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

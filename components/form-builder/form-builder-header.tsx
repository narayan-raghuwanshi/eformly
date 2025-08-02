"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Eye, Settings, Share, Save, Globe, Copy, Check, Clock, CheckCircle2 } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/components/ui/use-toast"
import Link from "next/link"
import type { Form } from "@/types"

interface FormBuilderHeaderProps {
  form: Form
  setForm: (form: Form) => void
  activeView: "builder" | "preview"
  setActiveView: (view: "builder" | "preview") => void
  onSave: () => void
  isSaving: boolean
  saveStatus: "saved" | "saving" | "unsaved"
  lastSavedTime: Date
}

export function FormBuilderHeader({
  form,
  setForm,
  activeView,
  setActiveView,
  onSave,
  isSaving,
  saveStatus,
  lastSavedTime,
}: FormBuilderHeaderProps) {
  const [isPublishing, setIsPublishing] = useState(false)
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [copied, setCopied] = useState(false)

  const formUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/f/${form.slug}`

  const handlePublish = async () => {
    if (form.fields.length === 0) {
      toast({
        title: "Cannot publish empty form",
        description: "Add at least one field before publishing your form.",
        variant: "destructive",
      })
      return
    }

    setIsPublishing(true)
    try {
      const response = await fetch(`/api/forms/${form._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, isPublished: !form.isPublished }),
      })

      if (response.ok) {
        setForm({ ...form, isPublished: !form.isPublished })
        toast({
          title: form.isPublished ? "Form unpublished" : "Form published successfully!",
          description: form.isPublished
            ? "Your form is now private and no longer accepting responses."
            : "Your form is now live and ready to collect responses.",
        })

        if (!form.isPublished) {
          setShowShareDialog(true)
        }
      } else {
        throw new Error("Failed to publish form")
      }
    } catch (error) {
      console.error("Error publishing form:", error)
      toast({
        title: "Error",
        description: "Failed to publish form. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsPublishing(false)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      toast({
        title: "Link copied!",
        description: "Form link has been copied to your clipboard.",
      })
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error("Failed to copy:", error)
      toast({
        title: "Failed to copy",
        description: "Please copy the link manually.",
        variant: "destructive",
      })
    }
  }

  const formatLastSaved = (date: Date) => {
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (diffInSeconds < 60) {
      return "Just now"
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60)
      return `${minutes} minute${minutes > 1 ? "s" : ""} ago`
    } else {
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
  }

  const getSaveStatusIcon = () => {
    switch (saveStatus) {
      case "saving":
        return <Clock className="w-3 h-3 animate-pulse" />
      case "saved":
        return <CheckCircle2 className="w-3 h-3 text-green-600" />
      case "unsaved":
        return <Clock className="w-3 h-3 text-orange-500" />
      default:
        return null
    }
  }

  const getSaveStatusText = () => {
    switch (saveStatus) {
      case "saving":
        return "Saving..."
      case "saved":
        return `Saved ${formatLastSaved(lastSavedTime)}`
      case "unsaved":
        return "Unsaved changes"
      default:
        return ""
    }
  }

  return (
    <>
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" asChild className="text-gray-600 hover:text-black hover:bg-gray-50">
              <Link href="/dashboard">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Link>
            </Button>

            <div className="flex items-center space-x-3">
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="text-lg font-medium border-none shadow-none px-0 focus-visible:ring-0 text-black"
                placeholder="Untitled Form"
              />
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
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Save Status Indicator */}
            <div className="flex items-center space-x-2 text-xs text-gray-500">
              {getSaveStatusIcon()}
              <span>{getSaveStatusText()}</span>
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant={activeView === "builder" ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveView("builder")}
                className={
                  activeView === "builder"
                    ? "bg-black hover:bg-gray-800"
                    : "border-gray-300 text-black hover:bg-gray-50"
                }
              >
                Build
              </Button>

              <Button
                variant={activeView === "preview" ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveView("preview")}
                className={
                  activeView === "preview"
                    ? "bg-black hover:bg-gray-800"
                    : "border-gray-300 text-black hover:bg-gray-50"
                }
              >
                <Eye className="w-4 h-4 mr-2" />
                Preview
              </Button>

              <Button
                variant="outline"
                size="sm"
                className="border-gray-300 text-black hover:bg-gray-50 bg-transparent"
              >
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={onSave}
                disabled={isSaving || saveStatus === "saved"}
                className="border-gray-300 text-black hover:bg-gray-50 bg-transparent"
              >
                <Save className="w-4 h-4 mr-2" />
                {isSaving ? "Saving..." : "Save"}
              </Button>

              {form.isPublished && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowShareDialog(true)}
                  className="border-gray-300 text-black hover:bg-gray-50 bg-transparent"
                >
                  <Share className="w-4 h-4 mr-2" />
                  Share
                </Button>
              )}

              <Button
                size="sm"
                onClick={handlePublish}
                disabled={isPublishing}
                className={form.isPublished ? "bg-gray-600 hover:bg-gray-700" : "bg-black hover:bg-gray-800"}
              >
                <Globe className="w-4 h-4 mr-2" />
                {isPublishing ? "Publishing..." : form.isPublished ? "Unpublish" : "Publish"}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent className="sm:max-w-md bg-white border-gray-200">
          <DialogHeader>
            <DialogTitle className="text-black">Share Your Form</DialogTitle>
            <DialogDescription className="text-gray-600">
              Your form is now live! Share this link to start collecting responses.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="grid flex-1 gap-2">
                <label htmlFor="link" className="sr-only">
                  Link
                </label>
                <Input id="link" value={formUrl} readOnly className="border-gray-300" />
              </div>
              <Button
                type="button"
                size="sm"
                className="px-3 bg-black hover:bg-gray-800"
                onClick={() => copyToClipboard(formUrl)}
              >
                <span className="sr-only">Copy</span>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Globe className="w-4 h-4" />
              <span>Anyone with this link can submit responses</span>
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setShowShareDialog(false)}
                className="border-gray-300 text-black hover:bg-gray-50"
              >
                Close
              </Button>
              <Button asChild className="bg-black hover:bg-gray-800">
                <Link href={formUrl} target="_blank">
                  Open Form
                </Link>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

"use client"

import { useState, useEffect } from "react"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DashboardStats } from "@/components/dashboard/dashboard-stats"
import { FormGrid } from "@/components/dashboard/form-grid"
import { CreateFormDialog } from "@/components/dashboard/create-form-dialog"
import type { Form } from "@/types"

export default function DashboardPage() {
  const [forms, setForms] = useState<Form[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchForms()
  }, [])

  const fetchForms = async () => {
    try {
      const response = await fetch("/api/forms")
      if (response.ok) {
        const data = await response.json()
        setForms(data)
      }
    } catch (error) {
      console.error("Error fetching forms:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFormCreated = (newForm: Form) => {
    setForms([newForm, ...forms])
  }

  const handleFormDeleted = (formId: string) => {
    setForms(forms.filter((form) => form._id !== formId))
  }

  return (
    <div className="min-h-screen bg-gray-50 relative overflow-hidden">
      {/* Enhanced Background Pattern with Grain */}
      <div className="absolute inset-0 bg-dashboard-pattern"></div>
      <div className="absolute inset-0 noise-texture"></div>

      {/* Enhanced Floating Decorative Elements */}
      <div className="floating-element top-32 right-20 text-black animate-float-slow">
        <div className="floating-circle" style={{ width: "150px", height: "150px" }}></div>
      </div>
      <div className="floating-element bottom-40 left-16 text-black animate-float-delayed">
        <div className="floating-square" style={{ width: "80px", height: "80px" }}></div>
      </div>
      <div className="floating-element top-1/2 right-1/4 text-black animate-pulse-subtle">
        <div className="floating-line"></div>
      </div>
      <div className="floating-element bottom-1/3 right-1/3 text-black animate-float-reverse">
        <div className="floating-square" style={{ width: "60px", height: "60px" }}></div>
      </div>

      <DashboardHeader />
      <main className="container mx-auto px-4 py-8 relative z-10">
        <div className="flex items-center justify-between mb-8">
          <div className="decorative-line">
            <h1 className="text-3xl font-bold text-black mb-2">Dashboard</h1>
            <p className="text-gray-600">Manage your forms and view responses</p>
          </div>
          <CreateFormDialog onFormCreated={handleFormCreated} />
        </div>

        <DashboardStats forms={forms} />
        <FormGrid forms={forms} isLoading={isLoading} onFormDeleted={handleFormDeleted} />
      </main>
    </div>
  )
}

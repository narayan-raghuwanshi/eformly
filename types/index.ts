export interface User {
  _id?: string
  email: string
  password: string
  name: string
  createdAt: Date
  updatedAt: Date
}

export interface FormField {
  id: string
  type: "text" | "email" | "number" | "textarea" | "select" | "radio" | "checkbox" | "file" | "date" | "rating"
  label: string
  placeholder?: string
  required: boolean
  options?: string[] // for select, radio, checkbox
  validation?: {
    min?: number
    max?: number
    pattern?: string
  }
  order: number
}

export interface Form {
  _id?: string
  userId: string
  title: string
  description?: string
  fields: FormField[]
  settings: {
    theme: "light" | "dark" | "custom"
    layout: "single-page" | "multi-step"
    customColors?: {
      primary: string
      background: string
      text: string
    }
  }
  isPublished: boolean
  slug: string
  stats?: {
    totalResponses: number
    totalViews: number
    lastResponseAt?: Date
  }
  createdAt: Date
  updatedAt: Date
}

export interface FormResponse {
  _id?: string
  formId: string
  responses: Record<string, any>
  submittedAt: Date
  ipAddress?: string
  userAgent?: string
}

export interface CreateFormData {
  title: string
  description?: string
  template?: "single-page" | "multi-step"
}

export interface FormAnalytics {
  totalResponses: number
  responsesOverTime: Array<{
    _id: string
    count: number
  }>
  fieldAnalytics: Array<{
    fieldId: string
    fieldLabel: string
    fieldType: string
    totalResponses: number
    responseRate: string
    optionCounts?: Record<string, number>
    averageRating?: string
    ratingCounts?: Record<string, number>
    min?: number
    max?: number
    average?: string
  }>
  form: {
    title: string
    createdAt: Date
    isPublished: boolean
  }
}

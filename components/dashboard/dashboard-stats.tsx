import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Eye, Users, TrendingUp } from "lucide-react"
import type { Form } from "@/types"

interface DashboardStatsProps {
  forms: Form[]
}

export function DashboardStats({ forms }: DashboardStatsProps) {
  const totalForms = forms.length
  const publishedForms = forms.filter((form) => form.isPublished).length
  const draftForms = totalForms - publishedForms
  const totalResponses = forms.reduce((sum, form) => sum + (form.stats?.totalResponses || 0), 0)
  const totalViews = forms.reduce((sum, form) => sum + (form.stats?.totalViews || 0), 0)
  const conversionRate = totalViews > 0 ? ((totalResponses / totalViews) * 100).toFixed(1) : "0"

  const stats = [
    {
      title: "Total Forms",
      value: totalForms.toString(),
      icon: FileText,
      description: `${publishedForms} published, ${draftForms} drafts`,
    },
    {
      title: "Total Views",
      value: totalViews.toString(),
      icon: Eye,
      description: "Form views this month",
    },
    {
      title: "Responses",
      value: totalResponses.toString(),
      icon: Users,
      description: "Total responses received",
    },
    {
      title: "Conversion Rate",
      value: `${conversionRate}%`,
      icon: TrendingUp,
      description: "Views to responses ratio",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat) => (
        <Card
          key={stat.title}
          className="border-gray-200 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <div className="p-2 bg-gray-50 rounded-lg shadow-inner">
              <stat.icon className="h-4 w-4 text-gray-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-black">{stat.value}</div>
            <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

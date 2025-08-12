import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { companyName } from "@/lib/constants"
import { ArrowRight, Zap, Palette, BarChart3 } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      {/* Enhanced Background Pattern with Grain */}
      <div className="absolute inset-0 bg-hero-pattern"></div>
      <div className="absolute inset-0 mesh-gradient"></div>

      {/* Enhanced Floating Decorative Elements */}
      <div className="floating-element top-20 left-10 text-black animate-float">
        <div className="floating-circle"></div>
      </div>
      <div className="floating-element top-40 right-20 text-black animate-float-delayed">
        <div className="floating-square"></div>
      </div>
      <div className="floating-element bottom-32 left-1/4 text-black animate-float-slow">
        <div className="floating-line"></div>
      </div>
      <div className="floating-element top-1/3 right-1/3 text-black animate-float-reverse">
        <div className="floating-circle" style={{ width: "120px", height: "120px" }}></div>
      </div>
      <div className="floating-element bottom-1/4 right-1/4 text-black animate-pulse-subtle">
        <div className="floating-square" style={{ width: "80px", height: "80px" }}></div>
      </div>

      {/* Header with Enhanced Texture */}
      <header className="border-b header-textured relative z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center shadow-sm">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-black">{companyName}</span>
          </div>
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="/features" className="text-gray-600 hover:text-black transition-colors">
              Features
            </Link>
            <Link href="/pricing" className="text-gray-600 hover:text-black transition-colors">
              Pricing
            </Link>
            <Link href="/login" className="text-gray-600 hover:text-black transition-colors">
              Sign In
            </Link>
            <Button asChild className="bg-black hover:bg-gray-800 transition-colors shadow-sm">
              <Link href="/register">Get Started</Link>
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero Section with Enhanced Background */}
      <section className="container mx-auto px-4 py-20 text-center relative z-10">
        <div className="decorative-line mb-8">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-black">
            Beautiful Forms,
            <br />
            Built in Minutes
          </h1>
        </div>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Create stunning, customizable forms with our intuitive drag-and-drop builder. Collect responses, analyze data,
          and engage your audience like never before.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            size="lg"
            asChild
            className="text-lg px-8 py-3 bg-black hover:bg-gray-800 transition-all hover:scale-105 shadow-lg"
          >
            <Link href="/register">
              Start Building Free
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </Button>
          <Button
            size="lg"
            variant="outline"
            asChild
            className="text-lg px-8 py-3 border-gray-300 text-black hover:bg-gray-50 bg-white/80 backdrop-blur-sm transition-all hover:scale-105 shadow-sm"
          >
            <Link href="/demo">View Demo</Link>
          </Button>
        </div>
      </section>

      {/* Features Section with Enhanced Textures */}
      <section className="container mx-auto px-4 py-20 relative">
        <div className="absolute inset-0 bg-subtle-dots noise-texture"></div>
        <div className="absolute inset-0 gradient-overlay-top"></div>
        <div className="relative z-10">
          <h2 className="text-3xl font-bold text-center mb-12 text-black">{companyName}</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center border-gray-200 decorative-corner hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4 shadow-inner">
                  <Zap className="w-6 h-6 text-black" />
                </div>
                <CardTitle className="text-black">Lightning Fast</CardTitle>
                <CardDescription className="text-gray-600">
                  Build professional forms in minutes with our intuitive drag-and-drop interface
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center border-gray-200 decorative-corner hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4 shadow-inner">
                  <Palette className="w-6 h-6 text-black" />
                </div>
                <CardTitle className="text-black">Fully Customizable</CardTitle>
                <CardDescription className="text-gray-600">
                  Match your brand with custom themes, colors, and layouts that look amazing
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center border-gray-200 decorative-corner hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4 shadow-inner">
                  <BarChart3 className="w-6 h-6 text-black" />
                </div>
                <CardTitle className="text-black">Powerful Analytics</CardTitle>
                <CardDescription className="text-gray-600">
                  Get insights from your responses with beautiful charts and detailed analytics
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section with Enhanced Background */}
      <section className="bg-black text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-subtle-lines opacity-20"></div>
        <div className="absolute inset-0 noise-texture opacity-30"></div>
        <div className="floating-element top-10 left-10 text-white animate-float-delayed">
          <div className="floating-square" style={{ width: "80px", height: "80px" }}></div>
        </div>
        <div className="floating-element bottom-10 right-10 text-white animate-float">
          <div className="floating-circle" style={{ width: "100px", height: "100px" }}></div>
        </div>
        <div className="floating-element top-1/2 left-1/3 text-white animate-pulse-subtle">
          <div className="floating-line"></div>
        </div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl mb-8 text-gray-300">
            Join thousands of users who trust {companyName} for their form building needs
          </p>
          <Button
            size="lg"
            variant="secondary"
            asChild
            className="text-lg px-8 py-3 bg-white text-black hover:bg-gray-100 transition-all hover:scale-105 shadow-lg"
          >
            <Link href="/register">Create Your First Form</Link>
          </Button>
        </div>
      </section>

      {/* Footer with Texture */}
      <footer className="py-12 relative">
        <div className="absolute inset-0 bg-subtle-grid"></div>
        <div className="absolute inset-0 gradient-overlay-bottom"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex items-center justify-between decorative-line">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-black rounded flex items-center justify-center shadow-sm">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-black">{companyName}</span>
            </div>
            <p className="text-gray-600">© 2024 {companyName}. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

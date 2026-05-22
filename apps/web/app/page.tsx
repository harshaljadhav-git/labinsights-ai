// apps/web/app/page.tsx
// Landing page — redirects authenticated users to dashboard

import Link from "next/link";
import {
  ArrowRight,
  Shield,
  Zap,
  BarChart3,
  Upload,
  Brain,
  Heart,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-mesh">
      {/* Navigation */}
      <nav className="fixed top-0 inset-x-0 z-50 glass-card !rounded-none border-x-0 border-t-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
                <Heart className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">
                LabInsight AI
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className="text-sm font-medium text-navy-600 dark:text-navy-300 hover:text-brand-600 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-brand-500 to-brand-700 rounded-lg hover:from-brand-600 hover:to-brand-800 transition-all shadow-glow-brand hover:shadow-lg"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="animate-in">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 dark:bg-brand-950 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-400 text-sm font-medium mb-8">
              <Zap className="w-3.5 h-3.5" />
              Powered by Claude AI & Google Document AI
            </div>
          </div>

          <h1 className="animate-in-delay-1 text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-navy-900 dark:text-white mb-6">
            Understand Your{" "}
            <span className="gradient-text-vivid">Lab Reports</span>
            <br />
            Like Never Before
          </h1>

          <p className="animate-in-delay-2 max-w-2xl mx-auto text-lg sm:text-xl text-navy-500 dark:text-navy-400 mb-10 leading-relaxed">
            Upload your blood tests, lipid panels, thyroid reports — get
            instant AI-powered insights with personalized dietary and lifestyle
            recommendations.
          </p>

          <div className="animate-in-delay-3 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 text-base font-semibold text-white bg-gradient-to-r from-brand-500 to-brand-700 rounded-xl hover:from-brand-600 hover:to-brand-800 transition-all shadow-glow-brand hover:shadow-xl hover:-translate-y-0.5"
            >
              Upload Your First Report
              <Upload className="w-5 h-5" />
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 text-base font-semibold text-navy-700 dark:text-navy-200 bg-white dark:bg-navy-800 rounded-xl border border-navy-200 dark:border-navy-700 hover:bg-navy-50 dark:hover:bg-navy-700 transition-all"
            >
              Sign In to Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white mb-4">
              How It Works
            </h2>
            <p className="text-navy-500 dark:text-navy-400 max-w-xl mx-auto">
              Three simple steps to actionable health insights
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 stagger-children">
            {/* Step 1 */}
            <div className="glass-card p-8 text-center group hover:shadow-glow-brand transition-all duration-300 hover:-translate-y-1">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <Upload className="w-7 h-7 text-white" />
              </div>
              <div className="text-xs font-bold text-brand-500 uppercase tracking-wider mb-2">
                Step 1
              </div>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white mb-3">
                Upload Report
              </h3>
              <p className="text-navy-500 dark:text-navy-400 text-sm leading-relaxed">
                Drag and drop your lab report PDF or image. We support all major
                lab formats — CBC, lipid panels, thyroid tests, and more.
              </p>
            </div>

            {/* Step 2 */}
            <div className="glass-card p-8 text-center group hover:shadow-glow-brand transition-all duration-300 hover:-translate-y-1">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <Brain className="w-7 h-7 text-white" />
              </div>
              <div className="text-xs font-bold text-brand-500 uppercase tracking-wider mb-2">
                Step 2
              </div>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white mb-3">
                AI Analysis
              </h3>
              <p className="text-navy-500 dark:text-navy-400 text-sm leading-relaxed">
                Our AI extracts every parameter, compares against reference
                ranges, and generates personalized health insights in seconds.
              </p>
            </div>

            {/* Step 3 */}
            <div className="glass-card p-8 text-center group hover:shadow-glow-brand transition-all duration-300 hover:-translate-y-1">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <BarChart3 className="w-7 h-7 text-white" />
              </div>
              <div className="text-xs font-bold text-brand-500 uppercase tracking-wider mb-2">
                Step 3
              </div>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white mb-3">
                Get Insights
              </h3>
              <p className="text-navy-500 dark:text-navy-400 text-sm leading-relaxed">
                Receive detailed dietary suggestions, lifestyle recommendations,
                supplement guidance, and health trend tracking.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Shield, label: "HIPAA-Aware", desc: "End-to-end encryption" },
              { icon: Zap, label: "30s Processing", desc: "Lightning-fast OCR" },
              { icon: Brain, label: "Claude AI", desc: "Advanced insights" },
              { icon: BarChart3, label: "Trend Tracking", desc: "Monitor over time" },
            ].map(({ icon: Icon, label, desc }) => (
              <div
                key={label}
                className="flex items-center gap-4 p-4 rounded-xl bg-muted/50"
              >
                <div className="w-10 h-10 rounded-lg bg-brand-100 dark:bg-brand-950 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                </div>
                <div>
                  <div className="font-semibold text-sm text-navy-900 dark:text-white">
                    {label}
                  </div>
                  <div className="text-xs text-navy-500 dark:text-navy-400">
                    {desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 sm:px-6 lg:px-8 border-t border-border">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-navy-500 dark:text-navy-400">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-brand-500" />
            <span>© {new Date().getFullYear()} LabInsight AI. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="#" className="hover:text-brand-500 transition-colors">
              Privacy Policy
            </Link>
            <Link href="#" className="hover:text-brand-500 transition-colors">
              Terms of Service
            </Link>
            <Link href="#" className="hover:text-brand-500 transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

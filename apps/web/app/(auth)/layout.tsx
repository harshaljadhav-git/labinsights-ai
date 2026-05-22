import { Heart } from "lucide-react";
import Link from "next/link";
import React from "react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col sm:flex-row bg-background">
      {/* Left side - Branding/Illustration */}
      <div className="hidden sm:flex sm:w-1/2 lg:w-5/12 bg-navy-950 text-white p-12 flex-col justify-between relative overflow-hidden border-r border-border">
        <div className="absolute inset-0 bg-gradient-mesh opacity-50"></div>
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-glow-brand">
            <Heart className="w-5 h-5 text-white" />
          </div>
          <Link href="/" className="text-2xl font-bold tracking-tight text-white hover:text-brand-200 transition-colors">
            LabInsight AI
          </Link>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight mb-6">
            Understand Your Health Better.
          </h1>
          <p className="text-navy-300 text-lg leading-relaxed">
            Upload your lab reports and instantly receive AI-powered insights, personalized dietary recommendations, and health trends.
          </p>
        </div>

        <div className="relative z-10 text-sm text-navy-400">
          © {new Date().getFullYear()} LabInsight AI. All rights reserved.
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative">
        <div className="absolute top-6 left-6 sm:hidden">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center">
              <Heart className="w-4 h-4 text-white" />
            </div>
          </Link>
        </div>
        
        <div className="w-full max-w-md animate-in-delay-1">
          {children}
        </div>
      </div>
    </div>
  );
}

// apps/web/app/layout.tsx
import type { Metadata, Viewport } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "LabInsight AI — Smart Lab Report Analysis",
    template: "%s | LabInsight AI",
  },
  description:
    "Upload your medical lab reports and receive AI-powered health insights, dietary recommendations, and lifestyle suggestions. Trusted by patients and healthcare providers.",
  keywords: [
    "lab report analysis",
    "medical AI",
    "health insights",
    "blood test analysis",
    "health dashboard",
  ],
  authors: [{ name: "LabInsight AI" }],
  creator: "LabInsight AI",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "LabInsight AI",
    title: "LabInsight AI — Smart Lab Report Analysis",
    description:
      "Upload your medical lab reports and receive AI-powered health insights.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

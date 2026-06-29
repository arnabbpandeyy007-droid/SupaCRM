import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { DragProvider } from "@/lib/dnd/dragContext";

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SupaBuyer CRM — Enterprise Sales & Customer Platform",
  description:
    "World-class enterprise CRM for managing leads, customers, sales, marketing, quotations, invoices, support, analytics, automation, and team collaboration.",
  keywords: [
    "SupaBuyer CRM",
    "CRM",
    "Sales Pipeline",
    "Lead Management",
    "Customer Management",
    "Enterprise SaaS",
  ],
  authors: [{ name: "SupaBuyer" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "SupaBuyer CRM",
    description: "Enterprise-grade sales & customer relationship platform",
    siteName: "SupaBuyer CRM",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SupaBuyer CRM",
    description: "Enterprise-grade sales & customer relationship platform",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} font-sans antialiased bg-background text-foreground min-h-screen`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <DragProvider>
            {children}
            <Toaster />
            <SonnerToaster richColors position="top-right" />
          </DragProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Toaster } from "@/components/ui/toaster"
import "./admin.css"

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] })
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Admin | Ethnique",
  description: "Admin dashboard for Ethnique ethnic wear store",
}

const AdminRootLayout = ({ children }: { children: React.ReactNode }) => (
  <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
    <body className="min-h-full bg-background text-foreground">
      {children}
      <Toaster />
    </body>
  </html>
)

export default AdminRootLayout

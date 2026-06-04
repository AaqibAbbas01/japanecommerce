import type { Metadata } from "next"
import { Geist_Mono, Montserrat } from "next/font/google"
import { Toaster } from "@/components/ui/toaster"
import "./admin.css"

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
})
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Admin | Naaz Indocraft",
  description: "Admin dashboard for Naaz Indocraft",
}

const AdminRootLayout = ({ children }: { children: React.ReactNode }) => (
  <html lang="en" className={`${montserrat.variable} ${geistMono.variable} h-full antialiased`}>
    <body className="min-h-full bg-background text-foreground">
      {children}
      <Toaster />
    </body>
  </html>
)

export default AdminRootLayout

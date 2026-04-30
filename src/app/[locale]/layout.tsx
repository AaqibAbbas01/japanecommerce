import type { Metadata } from "next"
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google"
import { NextIntlClientProvider } from "next-intl"
import { getMessages, setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/toaster"
import { LanguageSelector } from "@/components/storefront/language-selector"
import { CartProvider } from "@/components/storefront/cart-provider"
import { locales, type Locale } from "@/i18n/config"
import "../globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
})

export const metadata: Metadata = {
  title: "Ethnique - Timeless Ethnic Wear",
  description:
    "Discover handcrafted ethnic wear from India and Japan. Sarees, lehengas, kimonos, and more.",
}

export const generateStaticParams = () => locales.map((locale) => ({ locale }))

const LocaleLayout = async ({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) => {
  const { locale } = await params
  if (!locales.includes(locale as Locale)) notFound()

  setRequestLocale(locale)
  const messages = await getMessages()

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <NextIntlClientProvider messages={messages} locale={locale}>
          <TooltipProvider delayDuration={200}>
            <CartProvider>
              <LanguageSelector />
              {children}
              <Toaster />
            </CartProvider>
          </TooltipProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}

export default LocaleLayout

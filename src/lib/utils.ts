import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

export const formatPrice = (
  price: number | string,
  locale: "en" | "ja" = "en"
) => {
  const numPrice = typeof price === "string" ? parseFloat(price) : price
  if (locale === "ja") {
    return new Intl.NumberFormat("ja-JP", {
      style: "currency",
      currency: "JPY",
      maximumFractionDigits: 0,
    }).format(numPrice)
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(numPrice)
}

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")

export const formatDate = (date: Date | string, locale: "en" | "ja" = "en") => {
  const d = typeof date === "string" ? new Date(date) : date
  return new Intl.DateTimeFormat(locale === "ja" ? "ja-JP" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(d)
}

export const normalizeImageUrl = (url?: string | null) => {
  if (!url) return "/placeholder.svg"

  if (url.includes("photo-1614886137436-b50ce81f48b6")) {
    return url.replace("photo-1614886137436-b50ce81f48b6", "photo-1610030469983-98e550d6193c")
  }

  return url
}

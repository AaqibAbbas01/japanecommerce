"use client"

import { useSearchParams } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import { useRouter, usePathname } from "@/i18n/routing"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { Category } from "@/db/schema"
import type { Locale } from "@/i18n/config"

type Props = { categories: Category[] }

export const ProductFilters = ({ categories }: Props) => {
  const t = useTranslations("Filters")
  const locale = useLocale() as Locale
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const currentCategory = searchParams.get("category") || ""
  const currentSort = searchParams.get("sort") || "newest"

  const handleFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    router.push(`${pathname}?${params.toString()}`)
  }

  const handleClear = () => {
    router.push(pathname)
  }

  return (
    <div className="sticky top-[116px] rounded-lg border border-border bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="text-sm font-semibold">{t("title")}</h3>
        <button
          onClick={handleClear}
          className="text-xs font-semibold text-muted-foreground underline underline-offset-4 transition-colors hover:text-[oklch(0.61_0.16_42)]"
        >
          {t("clear")}
        </button>
      </div>

      {/* Sort */}
      <div className="mb-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{t("sortBy")}</p>
        <Select value={currentSort} onValueChange={(v) => handleFilter("sort", v)}>
          <SelectTrigger className="h-10 rounded-full border-border text-xs font-medium">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-lg border-border">
            <SelectItem value="newest" className="text-xs">{t("newest")}</SelectItem>
            <SelectItem value="price-asc" className="text-xs">{t("priceLowHigh")}</SelectItem>
            <SelectItem value="price-desc" className="text-xs">{t("priceHighLow")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Separator className="my-5 bg-border" />

      {/* Category */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{t("category")}</p>
        <div className="space-y-1">
          <button
            onClick={() => handleFilter("category", "")}
            className={cn(
              "w-full rounded-full px-3 py-2 text-left text-sm font-medium transition-colors",
              !currentCategory
                ? "bg-primary text-primary-foreground"
                : "hover:bg-secondary"
            )}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleFilter("category", cat.slug)}
              className={cn(
                "w-full rounded-full px-3 py-2 text-left text-sm font-medium transition-colors",
                currentCategory === cat.slug
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-secondary"
              )}
            >
              {locale === "ja" ? cat.nameJa : cat.nameEn}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

"use client"

import { useEffect, useState } from "react"
import { useTranslations, useLocale } from "next-intl"
import { useRouter, usePathname } from "@/i18n/routing"
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogHeader } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { localeFlags, locales, type Locale } from "@/i18n/config"
import { cn } from "@/lib/utils"
import { Globe2 } from "lucide-react"

const STORAGE_KEY = "language-preference-set"

export const LanguageSelector = () => {
  const t = useTranslations("LanguageSelect")
  const locale = useLocale() as Locale
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<Locale>(locale)

  useEffect(() => {
    const hasSet = typeof window !== "undefined" && localStorage.getItem(STORAGE_KEY)
    if (!hasSet) {
      setOpen(true)
    }
  }, [])

  const handleConfirm = () => {
    localStorage.setItem(STORAGE_KEY, "1")
    document.cookie = `NEXT_LOCALE=${selected}; path=/; max-age=${60 * 60 * 24 * 365}`
    setOpen(false)
    if (selected !== locale) {
      router.replace(pathname, { locale: selected })
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent hideClose className="max-w-md rounded-2xl border-border bg-background p-6 shadow-2xl shadow-black/20 sm:max-w-lg">
        <DialogHeader className="text-center sm:text-center">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-primary">
            <Globe2 className="h-6 w-6" />
          </div>
          <DialogTitle className="text-center text-2xl font-semibold">{t("title")}</DialogTitle>
          <DialogDescription className="text-center text-muted-foreground">{t("subtitle")}</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3 py-4">
          {locales.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setSelected(l)}
              className={cn(
                "flex flex-col items-center gap-2 rounded-xl border p-6 transition-all hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected === l ? "border-primary bg-secondary shadow-inner" : "border-border bg-white"
              )}
              aria-label={l === "en" ? t("english") : t("japanese")}
            >
              <span className="text-5xl">{localeFlags[l]}</span>
              <span className="text-base font-medium">
                {l === "en" ? t("english") : t("japanese")}
              </span>
            </button>
          ))}
        </div>
        <Button onClick={handleConfirm} size="lg" className="w-full rounded-full font-semibold">
          {t("continue")}
        </Button>
      </DialogContent>
    </Dialog>
  )
}

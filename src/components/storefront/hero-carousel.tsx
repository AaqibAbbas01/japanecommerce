"use client"

import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import { useLocale } from "next-intl"
import { Link } from "@/i18n/routing"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, ShieldCheck, Sparkles } from "lucide-react"
import { cn, normalizeImageUrl } from "@/lib/utils"
import type { Banner } from "@/db/schema"
import type { Locale } from "@/i18n/config"

type Props = { banners: Banner[] }

export const HeroCarousel = ({ banners }: Props) => {
  const locale = useLocale() as Locale
  const [current, setCurrent] = useState(0)

  const next = useCallback(
    () => setCurrent((i) => (i + 1) % banners.length),
    [banners.length]
  )
  const prev = useCallback(
    () => setCurrent((i) => (i - 1 + banners.length) % banners.length),
    [banners.length]
  )

  useEffect(() => {
    if (banners.length <= 1) return
    const id = setInterval(next, 5000)
    return () => clearInterval(id)
  }, [next, banners.length])

  if (banners.length === 0) return null

  return (
    <section className="relative w-full overflow-hidden bg-[oklch(0.21_0.035_55)]" aria-label="Hero Banner">
      <div className="relative min-h-[540px] w-full sm:min-h-[620px] lg:min-h-[680px]">
        {banners.map((banner, idx) => {
          const title = locale === "ja" ? banner.titleJa : banner.titleEn
          const subtitle = locale === "ja" ? banner.subtitleJa : banner.subtitleEn
          const cta = locale === "ja" ? banner.ctaJa : banner.ctaEn

          return (
            <div
              key={banner.id}
              className={cn(
                "absolute inset-0 h-full w-full transition-opacity duration-700 ease-in-out",
                idx === current ? "opacity-100 z-10" : "opacity-0 z-0"
              )}
              aria-hidden={idx !== current}
            >
              <div className="absolute inset-0 h-full w-full lg:left-[46%] lg:w-[54%]">
                <Image
                  src={normalizeImageUrl(banner.imageUrl)}
                  alt={title}
                  fill
                  className="object-cover"
                  priority={idx === 0}
                  sizes="(max-width: 1024px) 100vw, 60vw"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent lg:bg-gradient-to-r lg:from-[oklch(0.21_0.035_55)] lg:from-0% lg:via-[oklch(0.21_0.035_55)]/92 lg:via-43% lg:to-transparent lg:to-76%" />
              <div className="absolute inset-0 flex items-end pb-12 sm:items-center sm:pb-0">
                <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
                  <div className="max-w-2xl space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/85 backdrop-blur">
                      <Sparkles className="h-3.5 w-3.5" />
                      Curated occasionwear
                    </div>
                    <h1 className="text-balance text-5xl font-semibold leading-[0.98] text-white sm:text-6xl lg:text-7xl">
                      {title}
                    </h1>
                    {subtitle && (
                      <p className="max-w-lg text-base leading-7 text-white/82 sm:text-lg">
                        {subtitle}
                      </p>
                    )}
                    {banner.linkUrl && cta && (
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <Button
                          size="lg"
                          asChild
                          className="rounded-full bg-white px-8 font-semibold text-foreground shadow-xl shadow-black/20 hover:bg-white/90"
                        >
                          <Link href={banner.linkUrl}>{cta}</Link>
                        </Button>
                        <div className="flex items-center gap-2 text-sm text-white/75">
                          <ShieldCheck className="h-4 w-4" />
                          Quality checked before dispatch
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {banners.length > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-4 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-white/15 text-white backdrop-blur-sm hover:bg-white/25 sm:inline-flex"
            onClick={prev}
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-white/15 text-white backdrop-blur-sm hover:bg-white/25 sm:inline-flex"
            onClick={next}
            aria-label="Next slide"
          >
            <ChevronRight className="h-6 w-6" />
          </Button>

          <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-2">
            {banners.map((_, idx) => (
              <button
                key={idx}
                className={cn(
                  "h-2 rounded-full transition-all",
                  idx === current ? "w-8 bg-white" : "w-2 bg-white/45"
                )}
                onClick={() => setCurrent(idx)}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}

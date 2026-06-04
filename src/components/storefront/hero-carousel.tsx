"use client"

import { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn, normalizeImageUrl } from "@/lib/utils"
import type { Banner } from "@/db/schema"

type Props = { banners: Banner[] }

export const HeroCarousel = ({ banners }: Props) => {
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
    <section className="relative w-full overflow-hidden bg-[oklch(0.39_0.071_62)]" aria-label="Hero Banner">
      <div className="relative min-h-[540px] w-full sm:min-h-[620px] lg:min-h-[680px]">
        {banners.map((banner, idx) => {
          return (
            <div
              key={banner.id}
              className={cn(
                "absolute inset-0 h-full w-full transition-opacity duration-700 ease-in-out",
                idx === current ? "opacity-100 z-10" : "opacity-0 z-0"
              )}
              aria-hidden={idx !== current}
            >
              <div className="absolute inset-0 h-full w-full">
                <Image
                  src={normalizeImageUrl(banner.imageUrl)}
                  alt="Naaz Indocraft collection"
                  fill
                  className="object-cover"
                  priority={idx === 0}
                  sizes="100vw"
                />
              </div>
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(70,47,31,0.52),rgba(161,91,49,0.22)_46%,rgba(43,33,25,0.38))]" />
              <div className="absolute inset-0 flex items-center justify-center text-center">
                <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
                  <div className="space-y-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/80">
                      Naaz Indocraft
                    </p>
                    <h1 className="mx-auto max-w-[18rem] text-balance text-[22px] font-medium italic leading-9 text-white drop-shadow-md sm:max-w-3xl sm:text-[22px]">
                      Discover collections inspired by heritage, tailored for the modern generation.
                    </h1>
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

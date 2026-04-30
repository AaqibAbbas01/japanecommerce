"use client"

import { useEffect, useState } from "react"
import { usePathname } from "@/i18n/routing"
import { HeroCarousel } from "@/components/storefront/hero-carousel"
import type { Banner } from "@/db/schema"

export const StorefrontHero = () => {
  const pathname = usePathname()
  const [banners, setBanners] = useState<Banner[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let active = true

    fetch(`/api/banners?path=${encodeURIComponent(pathname)}`)
      .then((res) => (res.ok ? res.json() : { banners: [] }))
      .then((data) => {
        if (!active) return
        setBanners(data.banners || [])
        setLoaded(true)
      })
      .catch(() => {
        if (!active) return
        setBanners([])
        setLoaded(true)
      })

    return () => {
      active = false
    }
  }, [pathname])

  if (!loaded || banners.length === 0) return null

  return <HeroCarousel banners={banners} />
}

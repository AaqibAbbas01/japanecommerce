"use client"

import { useEffect, useState } from "react"
import { usePathname } from "@/i18n/routing"
import { HeroCarousel } from "@/components/storefront/hero-carousel"
import type { Banner } from "@/db/schema"

const DEFAULT_HOME_BANNER: Banner = {
  id: -1,
  pagePath: "/",
  titleEn: "Naaz Indocraft",
  titleJa: "Naaz Indocraft",
  subtitleEn: "Discover collections inspired by heritage, tailored for the modern generation.",
  subtitleJa: "伝統に着想を得て、現代の世代のために仕立てられたコレクションをご覧ください。",
  imageUrl: "/naaz-indocraft-landing-banner.png",
  linkUrl: "/products",
  ctaEn: "Explore Collection",
  ctaJa: "コレクションを見る",
  isActive: true,
  sortOrder: 0,
  createdAt: new Date(0),
}

export const StorefrontHero = () => {
  const pathname = usePathname()
  const [banners, setBanners] = useState<Banner[]>([])
  const [loaded, setLoaded] = useState(false)
  const isHomePath = pathname === "/" || pathname === "/en" || pathname === "/ja"

  useEffect(() => {
    let active = true
    setLoaded(false)

    fetch(`/api/banners?path=${encodeURIComponent(pathname)}`, {
      cache: "no-store",
    })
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

  const displayedBanners =
    loaded && banners.length > 0
      ? banners
      : isHomePath
        ? [DEFAULT_HOME_BANNER]
        : []

  if (displayedBanners.length === 0) return null

  return <HeroCarousel banners={displayedBanners} />
}

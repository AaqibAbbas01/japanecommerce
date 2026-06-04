import { NextResponse } from "next/server"
import { getDb } from "@/db"
import { banners } from "@/db/schema"
import { eq } from "drizzle-orm"

const normalizePath = (path: string | null) => {
  if (!path) return "/"
  const clean = path.split("?")[0].replace(/^\/(en|ja)(?=\/|$)/, "") || "/"
  return clean.endsWith("/") && clean !== "/" ? clean.slice(0, -1) : clean
}

const matchesPlacement = (placement: string, pathname: string) => {
  if (placement === "*") return true
  if (placement.endsWith("/*")) {
    const base = placement.slice(0, -2)
    return pathname === base || pathname.startsWith(`${base}/`)
  }
  return placement === pathname
}

export const GET = async (req: Request) => {
  try {
    const { searchParams } = new URL(req.url)
    const pathname = normalizePath(searchParams.get("path"))
    const db = getDb()

    const activeBanners = await db
      .select()
      .from(banners)
      .where(eq(banners.isActive, true))
      .orderBy(banners.sortOrder)

    const pageBanners = activeBanners.filter((banner) =>
      matchesPlacement(banner.pagePath, pathname)
    )

    return NextResponse.json(
      { banners: pageBanners },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    )
  } catch {
    return NextResponse.json(
      { error: "INTERNAL" },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    )
  }
}

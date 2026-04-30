import { NextResponse } from "next/server"
import { z } from "zod"
import { requireAdmin } from "@/lib/auth"
import { getDb } from "@/db"
import { banners } from "@/db/schema"

const schema = z.object({
  pagePath: z.string().min(1).default("*"),
  titleEn: z.string().min(1),
  titleJa: z.string().min(1),
  subtitleEn: z.string().optional(),
  subtitleJa: z.string().optional(),
  imageUrl: z.string().min(1),
  linkUrl: z.string().optional(),
  ctaEn: z.string().optional(),
  ctaJa: z.string().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().default(0),
})

export const GET = async () => {
  try {
    await requireAdmin()
    const db = getDb()
    const all = await db.select().from(banners).orderBy(banners.pagePath, banners.sortOrder)
    return NextResponse.json({ banners: all })
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 })
    }
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}

export const POST = async (req: Request) => {
  try {
    await requireAdmin()
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 })
    const db = getDb()
    const [banner] = await db.insert(banners).values(parsed.data).returning()
    return NextResponse.json({ banner })
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 })
    }
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}

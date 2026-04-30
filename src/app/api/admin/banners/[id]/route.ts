import { NextResponse } from "next/server"
import { z } from "zod"
import { requireAdmin } from "@/lib/auth"
import { getDb } from "@/db"
import { banners } from "@/db/schema"
import { eq } from "drizzle-orm"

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

export const PUT = async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  try {
    await requireAdmin()
    const { id } = await params
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 })
    const db = getDb()
    const [updated] = await db.update(banners).set(parsed.data).where(eq(banners.id, parseInt(id))).returning()
    return NextResponse.json({ banner: updated })
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 })
    }
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}

export const DELETE = async (_req: Request, { params }: { params: Promise<{ id: string }> }) => {
  try {
    await requireAdmin()
    const { id } = await params
    const db = getDb()
    await db.delete(banners).where(eq(banners.id, parseInt(id)))
    return NextResponse.json({ ok: true })
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 })
    }
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}

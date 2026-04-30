import { NextResponse } from "next/server"
import { z } from "zod"
import { requireAdmin } from "@/lib/auth"
import { getDb } from "@/db"
import { categories } from "@/db/schema"
import { desc, eq } from "drizzle-orm"
import { slugify } from "@/lib/utils"

const schema = z.object({
  nameEn: z.string().min(1),
  nameJa: z.string().min(1),
  descriptionEn: z.string().optional(),
  descriptionJa: z.string().optional(),
  imageUrl: z.string().optional(),
  sortOrder: z.number().default(0),
  isActive: z.boolean().default(true),
})

export const GET = async () => {
  try {
    await requireAdmin()
    const db = getDb()
    const all = await db.select().from(categories).orderBy(categories.sortOrder)
    return NextResponse.json({ categories: all })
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
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 })
    }
    const db = getDb()
    const data = parsed.data
    const [category] = await db
      .insert(categories)
      .values({
        slug: slugify(data.nameEn),
        nameEn: data.nameEn,
        nameJa: data.nameJa,
        descriptionEn: data.descriptionEn || null,
        descriptionJa: data.descriptionJa || null,
        imageUrl: data.imageUrl || null,
        sortOrder: data.sortOrder,
        isActive: data.isActive,
      })
      .returning()
    return NextResponse.json({ category })
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 })
    }
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}

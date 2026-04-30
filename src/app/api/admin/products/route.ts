import { NextResponse } from "next/server"
import { z } from "zod"
import { requireAdmin } from "@/lib/auth"
import { getDb } from "@/db"
import { products } from "@/db/schema"
import { desc } from "drizzle-orm"
import { slugify } from "@/lib/utils"

const schema = z.object({
  nameEn: z.string().min(1),
  nameJa: z.string().min(1),
  descriptionEn: z.string().min(1),
  descriptionJa: z.string().min(1),
  price: z.string().or(z.number()),
  compareAtPrice: z.string().or(z.number()).optional().nullable(),
  categoryId: z.number(),
  images: z.array(z.string()).default([]),
  sizes: z.array(z.string()).default([]),
  colors: z.array(z.string()).default([]),
  fabricEn: z.string().optional().nullable(),
  fabricJa: z.string().optional().nullable(),
  stock: z.number().min(0),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
})

export const GET = async () => {
  try {
    await requireAdmin()
    const db = getDb()
    const all = await db.select().from(products).orderBy(desc(products.createdAt))
    return NextResponse.json({ products: all })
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
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 })
    }
    const db = getDb()
    const data = parsed.data
    const slug = slugify(data.nameEn)

    const [product] = await db
      .insert(products)
      .values({
        slug,
        nameEn: data.nameEn,
        nameJa: data.nameJa,
        descriptionEn: data.descriptionEn,
        descriptionJa: data.descriptionJa,
        price: String(data.price),
        compareAtPrice: data.compareAtPrice ? String(data.compareAtPrice) : null,
        categoryId: data.categoryId,
        images: data.images,
        sizes: data.sizes,
        colors: data.colors,
        fabricEn: data.fabricEn || null,
        fabricJa: data.fabricJa || null,
        stock: data.stock,
        isFeatured: data.isFeatured,
        isActive: data.isActive,
      })
      .returning()

    return NextResponse.json({ product })
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 })
    }
    console.error("create product error", err)
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}

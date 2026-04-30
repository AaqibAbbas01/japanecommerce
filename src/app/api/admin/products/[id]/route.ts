import { NextResponse } from "next/server"
import { z } from "zod"
import { requireAdmin } from "@/lib/auth"
import { getDb } from "@/db"
import { products } from "@/db/schema"
import { eq } from "drizzle-orm"

const updateSchema = z.object({
  nameEn: z.string().min(1).optional(),
  nameJa: z.string().min(1).optional(),
  descriptionEn: z.string().min(1).optional(),
  descriptionJa: z.string().min(1).optional(),
  price: z.string().or(z.number()).optional(),
  compareAtPrice: z.string().or(z.number()).optional().nullable(),
  categoryId: z.number().optional(),
  images: z.array(z.string()).optional(),
  sizes: z.array(z.string()).optional(),
  colors: z.array(z.string()).optional(),
  fabricEn: z.string().optional().nullable(),
  fabricJa: z.string().optional().nullable(),
  stock: z.number().min(0).optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
})

export const PUT = async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  try {
    await requireAdmin()
    const { id } = await params
    const body = await req.json()
    const parsed = updateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 })
    }
    const db = getDb()
    const data: Record<string, any> = {}
    const d = parsed.data
    if (d.nameEn !== undefined) data.nameEn = d.nameEn
    if (d.nameJa !== undefined) data.nameJa = d.nameJa
    if (d.descriptionEn !== undefined) data.descriptionEn = d.descriptionEn
    if (d.descriptionJa !== undefined) data.descriptionJa = d.descriptionJa
    if (d.price !== undefined) data.price = String(d.price)
    if (d.compareAtPrice !== undefined) data.compareAtPrice = d.compareAtPrice ? String(d.compareAtPrice) : null
    if (d.categoryId !== undefined) data.categoryId = d.categoryId
    if (d.images !== undefined) data.images = d.images
    if (d.sizes !== undefined) data.sizes = d.sizes
    if (d.colors !== undefined) data.colors = d.colors
    if (d.fabricEn !== undefined) data.fabricEn = d.fabricEn
    if (d.fabricJa !== undefined) data.fabricJa = d.fabricJa
    if (d.stock !== undefined) data.stock = d.stock
    if (d.isFeatured !== undefined) data.isFeatured = d.isFeatured
    if (d.isActive !== undefined) data.isActive = d.isActive

    const [updated] = await db
      .update(products)
      .set(data)
      .where(eq(products.id, parseInt(id)))
      .returning()
    return NextResponse.json({ product: updated })
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 })
    }
    console.error("update product error", err)
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}

export const DELETE = async (_req: Request, { params }: { params: Promise<{ id: string }> }) => {
  try {
    await requireAdmin()
    const { id } = await params
    const db = getDb()
    await db.delete(products).where(eq(products.id, parseInt(id)))
    return NextResponse.json({ ok: true })
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 })
    }
    console.error("delete product error", err)
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}

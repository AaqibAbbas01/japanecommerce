import { NextResponse } from "next/server"
import { z } from "zod"
import { getSession } from "@/lib/auth"
import { getDb } from "@/db"
import { reviews } from "@/db/schema"

const schema = z.object({
  productId: z.number(),
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
})

export const POST = async (req: Request) => {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 })
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 })
    const db = getDb()
    const [review] = await db
      .insert(reviews)
      .values({
        productId: parsed.data.productId,
        userId: session.userId,
        rating: parsed.data.rating,
        comment: parsed.data.comment || null,
      })
      .returning()
    return NextResponse.json({ review })
  } catch (err) {
    console.error("create review error", err)
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}

import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { getDb } from "@/db"
import { wishlist, products } from "@/db/schema"
import { eq, and } from "drizzle-orm"

export const GET = async () => {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 })
    const db = getDb()
    const items = await db.query.wishlist.findMany({
      where: eq(wishlist.userId, session.userId),
      with: { product: true },
    })
    return NextResponse.json({ items })
  } catch (err) {
    console.error("get wishlist error", err)
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}

export const POST = async (req: Request) => {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 })
    const { productId } = await req.json()
    if (!productId) return NextResponse.json({ error: "productId required" }, { status: 400 })
    const db = getDb()
    const existing = await db
      .select()
      .from(wishlist)
      .where(and(eq(wishlist.userId, session.userId), eq(wishlist.productId, productId)))
      .limit(1)
    if (existing.length > 0) {
      await db
        .delete(wishlist)
        .where(and(eq(wishlist.userId, session.userId), eq(wishlist.productId, productId)))
      return NextResponse.json({ action: "removed" })
    }
    await db.insert(wishlist).values({ userId: session.userId, productId })
    return NextResponse.json({ action: "added" })
  } catch (err) {
    console.error("toggle wishlist error", err)
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}

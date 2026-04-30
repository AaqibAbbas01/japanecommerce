import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth"
import { getDb } from "@/db"
import { reviews } from "@/db/schema"
import { desc, eq } from "drizzle-orm"

export const GET = async () => {
  try {
    await requireAdmin()
    const db = getDb()
    const all = await db.query.reviews.findMany({
      with: { user: true, product: true },
      orderBy: [desc(reviews.createdAt)],
    })
    return NextResponse.json({ reviews: all })
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 })
    }
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}

import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth"
import { getDb } from "@/db"
import { orders } from "@/db/schema"
import { desc } from "drizzle-orm"

export const GET = async () => {
  try {
    await requireAdmin()
    const db = getDb()
    const all = await db.query.orders.findMany({
      with: { user: true, items: true },
      orderBy: [desc(orders.createdAt)],
    })
    return NextResponse.json({ orders: all })
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 })
    }
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}

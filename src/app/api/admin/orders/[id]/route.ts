import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth"
import { getDb } from "@/db"
import { orders } from "@/db/schema"
import { eq } from "drizzle-orm"

export const PUT = async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  try {
    await requireAdmin()
    const { id } = await params
    const body = await req.json()
    const db = getDb()
    const [updated] = await db
      .update(orders)
      .set({ status: body.status, updatedAt: new Date() })
      .where(eq(orders.id, parseInt(id)))
      .returning()
    return NextResponse.json({ order: updated })
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 })
    }
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}

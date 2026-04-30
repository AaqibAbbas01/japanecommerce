import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth"
import { getDb } from "@/db"
import { reviews } from "@/db/schema"
import { eq } from "drizzle-orm"

export const PUT = async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  try {
    await requireAdmin()
    const { id } = await params
    const body = await req.json()
    const db = getDb()
    const [updated] = await db
      .update(reviews)
      .set({ isApproved: body.isApproved })
      .where(eq(reviews.id, parseInt(id)))
      .returning()
    return NextResponse.json({ review: updated })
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
    await db.delete(reviews).where(eq(reviews.id, parseInt(id)))
    return NextResponse.json({ ok: true })
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 })
    }
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}

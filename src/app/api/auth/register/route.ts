import { NextResponse } from "next/server"
import { z } from "zod"
import { getDb } from "@/db"
import { users } from "@/db/schema"
import { eq } from "drizzle-orm"
import { hashPassword, createSession } from "@/lib/auth"

const schema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(191),
  password: z.string().min(6).max(128),
})

export const POST = async (req: Request) => {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      )
    }
    const { name, email, password } = parsed.data
    const db = getDb()
    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1)
    if (existing.length > 0) {
      return NextResponse.json({ error: "EMAIL_EXISTS" }, { status: 409 })
    }
    const passwordHash = await hashPassword(password)
    const [user] = await db
      .insert(users)
      .values({ name, email, passwordHash, role: "customer" })
      .returning()
    await createSession({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    })
    return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } })
  } catch (err) {
    console.error("register error", err)
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}

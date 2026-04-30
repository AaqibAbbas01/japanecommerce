import { NextResponse } from "next/server"
import { z } from "zod"
import { getUserByEmail, verifyPassword, createSession } from "@/lib/auth"

const schema = z.object({
  email: z.string().email().max(191),
  password: z.string().min(1).max(128),
})

export const POST = async (req: Request) => {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 })
    }
    const { email, password } = parsed.data
    const user = await getUserByEmail(email)
    if (!user) {
      return NextResponse.json({ error: "INVALID_CREDENTIALS" }, { status: 401 })
    }
    const ok = await verifyPassword(password, user.passwordHash)
    if (!ok) {
      return NextResponse.json({ error: "INVALID_CREDENTIALS" }, { status: 401 })
    }
    await createSession({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    })
    return NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    })
  } catch (err) {
    console.error("login error", err)
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}

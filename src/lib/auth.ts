import { SignJWT, jwtVerify } from "jose"
import { cookies } from "next/headers"
import bcrypt from "bcryptjs"
import { getDb } from "@/db"
import { users } from "@/db/schema"
import { eq } from "drizzle-orm"

const COOKIE_NAME = "session"
const ALG = "HS256"

const getSecret = () => {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set and at least 32 characters")
  }
  return new TextEncoder().encode(secret)
}

export type SessionPayload = {
  userId: number
  email: string
  role: "customer" | "admin"
  name: string
}

export const hashPassword = async (password: string) => bcrypt.hash(password, 10)

export const verifyPassword = async (password: string, hash: string) =>
  bcrypt.compare(password, hash)

export const createSession = async (payload: SessionPayload) => {
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecret())

  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  })
}

export const destroySession = async () => {
  const cookieStore = await cookies()
  cookieStore.delete(COOKIE_NAME)
}

export const getSession = async (): Promise<SessionPayload | null> => {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(COOKIE_NAME)?.value
    if (!token) return null
    const { payload } = await jwtVerify(token, getSecret())
    return payload as unknown as SessionPayload
  } catch {
    return null
  }
}

export const requireSession = async () => {
  const session = await getSession()
  if (!session) throw new Error("UNAUTHORIZED")
  return session
}

export const requireAdmin = async () => {
  const session = await getSession()
  if (!session || session.role !== "admin") throw new Error("FORBIDDEN")
  return session
}

export const getUserByEmail = async (email: string) => {
  const db = getDb()
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1)
  return user || null
}

export const verifySessionToken = async (token: string): Promise<SessionPayload | null> => {
  try {
    const { payload } = await jwtVerify(token, getSecret())
    return payload as unknown as SessionPayload
  } catch {
    return null
  }
}

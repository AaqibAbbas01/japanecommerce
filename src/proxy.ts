import createIntlMiddleware from "next-intl/middleware"
import { NextRequest, NextResponse } from "next/server"
import { jwtVerify } from "jose"
import { routing } from "@/i18n/routing"

const intlMiddleware = createIntlMiddleware(routing)

const verifyToken = async (token: string) => {
  try {
    const secret = process.env.JWT_SECRET
    if (!secret) return null
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    )
    return payload as { userId: number; email: string; role: "customer" | "admin"; name: string }
  } catch {
    return null
  }
}

export const proxy = async (request: NextRequest) => {
  const { pathname } = request.nextUrl

  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") {
      return NextResponse.next()
    }
    const token = request.cookies.get("session")?.value
    const session = token ? await verifyToken(token) : null
    if (!session || session.role !== "admin") {
      const url = request.nextUrl.clone()
      url.pathname = "/admin/login"
      return NextResponse.redirect(url)
    }
    return NextResponse.next()
  }

  if (pathname.startsWith("/api")) {
    return NextResponse.next()
  }

  return intlMiddleware(request)
}

export const config = {
  matcher: ["/((?!_next|_vercel|.*\\..*).*)"],
}

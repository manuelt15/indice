import { randomBytes } from "node:crypto"
import { NextRequest, NextResponse } from "next/server"
import { buildPolicy } from "@/lib/csp"

export function proxy(request: NextRequest) {
  const nonce = randomBytes(16).toString("base64")
  const policy = buildPolicy({ nonce, isDev: process.env.NODE_ENV === "development" })

  const headers = new Headers(request.headers)
  headers.set("Content-Security-Policy", policy)
  headers.set("x-nonce", nonce)
  const response = NextResponse.next({ request: { headers } })
  response.headers.set("Content-Security-Policy", policy)
  return response
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|icon.svg|favicon.ico).*)"],
}

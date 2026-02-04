import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

function getRoleHome(role: string): string {
  switch (role) {
    case "ADMIN": return "/admin"
    case "ASESOR": return "/asesor"
    case "CLIENTE": return "/cliente"
    default: return "/cliente"
  }
}

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const path = req.nextUrl.pathname
    const role = (token?.role as string) || ""

    if (path.startsWith("/admin") && role !== "ADMIN") {
      return NextResponse.redirect(new URL(getRoleHome(role), req.url))
    }

    if (path.startsWith("/asesor") && !["ADMIN", "ASESOR"].includes(role)) {
      return NextResponse.redirect(new URL(getRoleHome(role), req.url))
    }

    if (path.startsWith("/cliente") && !["ADMIN", "ASESOR", "CLIENTE"].includes(role)) {
      return NextResponse.redirect(new URL("/auth/signin", req.url))
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

export const config = {
  matcher: ["/admin/:path*", "/asesor/:path*", "/cliente/:path*"],
}

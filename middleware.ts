import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Auth guard. Intentionally `middleware.ts` (Edge runtime), NOT Next 16's `proxy.ts`:
// the OpenNext Cloudflare adapter does NOT support Node.js middleware (proxy), only Edge
// middleware, and Next 16's `proxy` is locked to Node. Pages run on Node under OpenNext,
// but this guard must stay Edge — so keep the legacy `middleware` convention here.
export function middleware(request: NextRequest) {
  const apiKey = request.cookies.get('semble_key')?.value
  if (!apiKey) {
    return NextResponse.redirect(new URL('/', request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/search', '/profile/:path*', '/collection/:path*', '/link'],
}

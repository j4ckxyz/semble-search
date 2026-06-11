import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// NOTE: this is intentionally `middleware.ts` (the legacy convention), NOT Next 16's
// newer `proxy.ts`. In Next 16 the `proxy` convention is locked to the Node.js runtime
// and cannot be set to Edge, but Cloudflare Pages (via @cloudflare/next-on-pages)
// requires every non-static route — middleware included — to run on the Edge runtime.
// `middleware` still compiles to Edge, so we keep it. Do not rename this to `proxy`
// unless you also move off next-on-pages (e.g. to the OpenNext Cloudflare adapter).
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

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const apiKey = request.cookies.get('semble_key')?.value
  if (!apiKey) {
    return NextResponse.redirect(new URL('/', request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/search', '/profile/:path*', '/collection/:path*', '/link'],
}

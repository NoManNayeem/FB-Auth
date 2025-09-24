import { NextResponse } from 'next/server'

export async function middleware(request) {
  // Simple cookie-based check to avoid edge runtime issues
  const sessionToken = request.cookies.get('next-auth.session-token') || 
                      request.cookies.get('__Secure-next-auth.session-token')
  
  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    if (!sessionToken) {
      return NextResponse.redirect(new URL('/api/auth/signin', request.url))
    }
  }
  
  return NextResponse.next()
}

export const config = { 
  matcher: ['/dashboard/:path*'],
  runtime: 'nodejs'
}


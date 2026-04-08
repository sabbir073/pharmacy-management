import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

const publicRoutes = ['/login', '/signup', '/forgot-password', '/verify-otp', '/reset-password'];
const authApiPrefix = '/api/auth';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Always allow NextAuth API routes
  if (pathname.startsWith(authApiPrefix)) {
    return NextResponse.next();
  }

  // Always allow static assets
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/images') ||
    pathname.startsWith('/logo')
  ) {
    return NextResponse.next();
  }

  const session = await auth();
  const isAuthenticated = !!session?.user;
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route));

  // Authenticated user trying to access login/signup -> redirect to dashboard
  if (isAuthenticated && isPublicRoute) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Unauthenticated user trying to access protected page -> redirect to login
  if (!isAuthenticated && !isPublicRoute && !pathname.startsWith('/api/')) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Unauthenticated user trying to access protected API -> 401
  if (!isAuthenticated && !isPublicRoute && pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Admin-only routes
  if (isAuthenticated && pathname.startsWith('/users') && session.user.role !== 'admin') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};

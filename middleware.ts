import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Define public routes that don't require authentication
  const publicRoutes = new Set([
    "/",
    "/login",
    "/register",
    "/auth/signin",
    "/auth/signup",
    "/forgot-password",
    "/reset-password",
    "/verify-otp",
    "/admin/login",
    "/admin/dashboard",
    "/terms",
    "/privacy",
    "/help",
    "/about",
    "/contact",
  ]);

  // Check if the current path is a public route
  const isStaticOrAuthAsset = (
    pathname.startsWith('/api/auth') ||
    pathname.startsWith('/_next') ||
    pathname === '/favicon.ico'
  );

  const isPublicRoute = publicRoutes.has(pathname);

  // If it's a public route, allow access
  if (isPublicRoute || isStaticOrAuthAsset) {
    return NextResponse.next();
  }

  // Allow all API routes to handle their own authentication
  if (pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  // Get the token from the request
  const token = await getToken({ 
    req: request, 
    secret: process.env.NEXTAUTH_SECRET 
  });

  // If user is not authenticated and trying to access protected route
  if (!token) {
    const signInUrl = new URL("/login", request.url);
    signInUrl.searchParams.set("callbackUrl", request.url);
    return NextResponse.redirect(signInUrl);
  }

  // Allow Military Hub pages for all authenticated users; UI will gate actions for non-pro

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (NextAuth.js routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api/auth|_next/static|_next/image|favicon.ico).*)",
  ],
};

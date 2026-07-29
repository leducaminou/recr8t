import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

const protectedCandidatePatterns = ["/candidate"];
const protectedCompanyPatterns = ["/company"];
const protectedAdminPatterns = ["/admin"];
const authPatterns = ["/login", "/register"];

function matchesPattern(pathname: string, patterns: string[]): boolean {
  return patterns.some((pattern) => {
    const withoutLocale = pathname.replace(/^\/(fr|en)/, "");
    return withoutLocale.startsWith(pattern);
  });
}

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static files, Next.js internals, and all API routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  // Redirect authenticated users away from auth pages
  if (token && matchesPattern(pathname, authPatterns)) {
    const locale = pathname.startsWith("/en") ? "en" : "fr";
    return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url));
  }

  // Protect candidate routes
  if (matchesPattern(pathname, protectedCandidatePatterns)) {
    if (!token) {
      const locale = pathname.startsWith("/en") ? "en" : "fr";
      const loginUrl = new URL(`/${locale}/login`, request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Protect company routes
  if (matchesPattern(pathname, protectedCompanyPatterns)) {
    if (!token) {
      const locale = pathname.startsWith("/en") ? "en" : "fr";
      const loginUrl = new URL(`/${locale}/login`, request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (token.role !== "COMPANY_MEMBER" && token.role !== "ADMIN" && token.role !== "SUPER_ADMIN") {
      const locale = pathname.startsWith("/en") ? "en" : "fr";
      return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url));
    }
  }

  // Protect admin routes
  if (matchesPattern(pathname, protectedAdminPatterns)) {
    if (!token) {
      const locale = pathname.startsWith("/en") ? "en" : "fr";
      const loginUrl = new URL(`/${locale}/login`, request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (token.role !== "ADMIN" && token.role !== "SUPER_ADMIN") {
      const locale = pathname.startsWith("/en") ? "en" : "fr";
      return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url));
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

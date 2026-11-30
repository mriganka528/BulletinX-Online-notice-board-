import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth-constants";
import { clerkConfigured } from "@/lib/identity-config";
import { getSiteUrl } from "@/lib/site-url";

function redirectToSignIn(request: NextRequest) {
  const signIn = new URL("/sign-in", request.url);
  signIn.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(signIn);
}

const isWorkspace = (pathname: string) => pathname === "/admin" || pathname.startsWith("/admin/");
const withClerk = clerkConfigured() ? clerkMiddleware(async (readAuth, request) => {
  if (isWorkspace(request.nextUrl.pathname) && !request.cookies.has(SESSION_COOKIE)) {
    const { userId } = await readAuth();
    if (!userId) return redirectToSignIn(request);
  }
}, { authorizedParties: [new URL(getSiteUrl()).origin] }) : null;

export default function middleware(request: NextRequest, event: NextFetchEvent) {
  if (withClerk) return withClerk(request, event);
  if (isWorkspace(request.nextUrl.pathname) && !request.cookies.has(SESSION_COOKIE)) return redirectToSignIn(request);
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*", "/sign-in/:path*", "/register-admin", "/reader/:path*", "/api/public/bookmarks",
    "/api/admin/:path*", "/api/auth/:path*", "/api/register-admin", "/api/get-all-admin",
    "/api/get-notices", "/api/get-notices-count", "/api/delete-notice", "/api/update-notice",
    "/api/upload-notice", "/api/remove-user", "/api/remove-registered-admin", "/api/send-mail",
  ],
};

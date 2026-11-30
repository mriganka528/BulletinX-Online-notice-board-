import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { consumeAuthToken } from "@/lib/auth";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token) return NextResponse.redirect(new URL("/sign-in?error=invalid-verification", request.url));
  const authToken = await consumeAuthToken(token, "EMAIL_VERIFICATION");
  if (!authToken) return NextResponse.redirect(new URL("/sign-in?error=expired-verification", request.url));
  await prismadb.admin.update({ where: { id: authToken.adminId }, data: { emailVerifiedAt: new Date() } });
  return NextResponse.redirect(new URL("/sign-in?verified=1", request.url));
}

import { NextResponse } from "next/server";
import { hasLocalAuthSchema } from "@/lib/local-auth-schema";
import prismadb from "@/lib/prismadb";
import { createSession, normalizeEmail, verifyPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    if (!await hasLocalAuthSchema()) return NextResponse.json({ message: "BulletinX password sign-in is unavailable. Use your existing admin sign-in." }, { status: 503 });
    const body = await request.json();
    const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!email || password.length < 1) return NextResponse.json({ message: "Email and password are required" }, { status: 400 });
    const admin = await prismadb.admin.findUnique({ where: { email } });
    if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
      return NextResponse.json({ message: "Invalid email or password" }, { status: 401 });
    }
    if (!admin.emailVerifiedAt) {
      return NextResponse.json({ message: "Please verify your email before signing in", code: "EMAIL_UNVERIFIED" }, { status: 403 });
    }
    await createSession(admin.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Sign in failed", error);
    return NextResponse.json({ message: "Unable to sign in" }, { status: 500 });
  }
}

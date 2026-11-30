import { NextResponse } from "next/server";
import { hasLocalAuthSchema } from "@/lib/local-auth-schema";
import { smtpConfigured } from "@/lib/identity-config";
import prismadb from "@/lib/prismadb";
import { appUrl, createAuthToken, normalizeEmail } from "@/lib/auth";
import { sendAuthEmail } from "@/lib/auth-mail";

export async function POST(request: Request) {
  const generic = { message: "If an account exists, a password reset link has been sent." };
  try {
    if (!smtpConfigured() || !await hasLocalAuthSchema()) return NextResponse.json({ message: "Password recovery is unavailable. If you use your existing admin sign-in, reset your password there." }, { status: 503 });
    const body = await request.json();
    const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
    const admin = email ? await prismadb.admin.findUnique({ where: { email } }) : null;
    if (admin) {
      const token = await createAuthToken(admin.id, "PASSWORD_RESET");
      const link = `${appUrl()}/reset-password?token=${encodeURIComponent(token)}`;
      await sendAuthEmail(admin.email, "Reset your BulletinX password", `<p>We received a request to reset your password.</p><p><a href="${link}">Reset your password</a>. This link expires in one hour.</p><p>If you did not request this, you can ignore this email.</p>`);
    }
    return NextResponse.json(generic);
  } catch (error) {
    console.error("Password reset request failed", error);
    return NextResponse.json(generic);
  }
}

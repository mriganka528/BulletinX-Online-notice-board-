import { NextResponse } from "next/server";
import { z } from "zod";
import { hasLocalAuthSchema } from "@/lib/local-auth-schema";
import { smtpConfigured } from "@/lib/identity-config";
import prismadb from "@/lib/prismadb";
import { appUrl, createAuthToken, getCurrentAdmin, hashPassword, normalizeEmail } from "@/lib/auth";
import { sendAuthEmail } from "@/lib/auth-mail";

const schema = z.object({
  firstName: z.string().trim().min(1).max(80),
  middleName: z.string().trim().max(80).optional(),
  lastName: z.string().trim().min(1).max(80),
  email: z.string().email().transform(normalizeEmail),
  password: z.string().min(12).max(128),
});

export async function POST(request: Request) {
  try {
    if (!smtpConfigured() || !await hasLocalAuthSchema()) return NextResponse.json({ message: "Email verification is unavailable. Admin setup requires SMTP and the auth database update." }, { status: 503 });
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ message: "Please provide valid details. Passwords must be at least 12 characters." }, { status: 400 });
    const actor = await getCurrentAdmin();
    const adminCount = await prismadb.admin.count();
    if (adminCount > 0 && !actor) return NextResponse.json({ message: "Admin registration is not available" }, { status: 403 });
    const existing = await prismadb.admin.findUnique({ where: { email: parsed.data.email } });
    if (existing) return NextResponse.json({ message: "An admin with this email already exists" }, { status: 409 });
    const admin = await prismadb.admin.create({
      data: {
        firstName: parsed.data.firstName,
        middleName: parsed.data.middleName || null,
        lastName: parsed.data.lastName,
        email: parsed.data.email,
        passwordHash: await hashPassword(parsed.data.password),
      },
    });
    const token = await createAuthToken(admin.id, "EMAIL_VERIFICATION");
    const link = `${appUrl()}/verify-email?token=${encodeURIComponent(token)}`;
    await sendAuthEmail(admin.email, "Verify your BulletinX email", `<p>Welcome to BulletinX.</p><p><a href="${link}">Verify your email address</a>. This link expires in 24 hours.</p>`);
    // A bootstrap account is intentionally not signed in until its email is verified.
    return NextResponse.json({ success: true, message: "Account created. Check your email to verify it." });
  } catch (error) {
    console.error("Admin registration failed", error);
    return NextResponse.json({ message: "Unable to create the admin account" }, { status: 500 });
  }
}

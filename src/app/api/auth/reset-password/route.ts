import { NextResponse } from "next/server";
import { z } from "zod";
import prismadb from "@/lib/prismadb";
import { consumeAuthToken, hashPassword } from "@/lib/auth";

const schema = z.object({ token: z.string().min(20), password: z.string().min(12).max(128) });

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ message: "Invalid token or password" }, { status: 400 });
    const token = await consumeAuthToken(parsed.data.token, "PASSWORD_RESET");
    if (!token) return NextResponse.json({ message: "This reset link is invalid or expired" }, { status: 400 });
    await prismadb.$transaction([
       prismadb.admin.update({ where: { id: token.adminId }, data: { passwordHash: await hashPassword(parsed.data.password), emailVerifiedAt: new Date() } }),
      prismadb.adminSession.updateMany({ where: { adminId: token.adminId, revokedAt: null }, data: { revokedAt: new Date() } }),
    ]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Password reset failed", error);
    return NextResponse.json({ message: "Unable to reset password" }, { status: 500 });
  }
}

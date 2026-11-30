import { auth } from "@clerk/nextjs/server";
import { getSession } from "@/lib/auth";
import { clerkConfigured } from "@/lib/identity-config";

export async function getReaderIdentity() {
  if (clerkConfigured()) {
    const { userId } = await auth();
    if (userId) return { id: userId, provider: "clerk" as const };
  }
  const session = await getSession();
  return session ? { id: "admin:" + session.adminId, provider: "password" as const } : null;
}

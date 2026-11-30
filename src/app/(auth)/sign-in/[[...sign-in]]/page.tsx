import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ClerkProvider } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { KeyRound } from "lucide-react";
import { AuthForm } from "@/components/auth/AuthForm";
import { ClerkAccountSignOut, ExistingAdminSignIn } from "@/components/auth/clerk-actions";
import { clerkConfigured, smtpConfigured } from "@/lib/identity-config";
import { getCurrentAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin sign in" };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string; verified?: string; registered?: string; error?: string; method?: string }> }) {
  const { next, verified, registered, error, method } = await searchParams;
  const nextPath = typeof next === "string" && /^\/admin(?:[/?]|$)/.test(next) && !/[\\\u0000-\u0020]/.test(next) ? next : "/admin";
  const provider = clerkConfigured();

  if (await getCurrentAdmin()) redirect(nextPath);
  const initialMessage = verified === "1" ? "Email verified. You can sign in now." :
    registered === "1" ? "Account created. Check your email to verify it before signing in." : "";
  const initialError = ["invalid-verification", "expired-verification"].includes(error ?? "") ? "This verification link is invalid or has expired." : "";
  if (!provider || method === "password" || initialMessage || initialError) {
    return <AuthForm mode="sign-in" nextPath={nextPath} initialMessage={initialMessage} initialError={initialError} />;
  }

  const { userId } = await auth();
  return <ClerkProvider>
    <span className="mb-5 grid size-11 place-items-center rounded-xl bg-secondary text-secondary-foreground"><KeyRound className="size-5" /></span>
    <h1 className="editorial mb-2 text-[2.7rem] leading-tight">Admin sign in</h1>
    {userId ? <>
      <p className="mb-5 text-sm leading-relaxed text-muted-foreground">This account is not registered as a BulletinX administrator.</p>
      <ClerkAccountSignOut full />
    </> : <>
      <p className="mb-6 text-sm leading-relaxed text-muted-foreground">Use your administrator account to manage the notice board.</p>
      <ExistingAdminSignIn nextPath={nextPath} />
      {smtpConfigured() && <Link href={"/sign-in?method=password&next=" + encodeURIComponent(nextPath)} className="mt-4 inline-block text-sm font-medium hover:underline">Sign in with a BulletinX password</Link>}
    </>}
  </ClerkProvider>;
}

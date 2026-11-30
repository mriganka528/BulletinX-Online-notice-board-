import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Verify email" };

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  if (typeof token === "string" && token) redirect("/api/auth/verify-email?token=" + encodeURIComponent(token));
  return <>
    <span className="mb-5 grid size-11 place-items-center rounded-xl bg-secondary"><MailCheck className="size-5" /></span>
    <h1 className="editorial text-[2.7rem] leading-tight">Verify your email</h1>
    <p className="mb-6 mt-2 text-sm text-muted-foreground">Open the verification link in your BulletinX email to finish setting up your admin account.</p>
    <Button asChild><Link href="/sign-in">Back to sign in</Link></Button>
  </>;
}

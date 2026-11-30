import type { Metadata } from "next";
import Link from "next/link";
import { ClerkProvider } from "@clerk/nextjs";
import { Bookmark } from "lucide-react";
import { getReaderIdentity } from "@/lib/reader";
import { BrandMark } from "@/components/board/brand";
import { ReaderSignOut } from "@/components/auth/reader-sign-out";
import { SignOutButton } from "@/components/auth/AuthForm";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Reader account", robots: { index: false, follow: false } };

export default async function ReaderAccount() {
  const identity = await getReaderIdentity();
  return <div className="page-wrap max-w-2xl pt-8 sm:pt-14"><Card className="shadow-none"><CardContent className="space-y-4 p-6 sm:p-8">
    <BrandMark className="size-14" />
    <h1 className="editorial text-4xl">Reader account</h1>
    <p className="text-sm text-muted-foreground">{identity ? "Your saved notices belong to this account." : "Sign in to save and sync notices."}</p>
    {identity ? <div className="flex flex-wrap items-center gap-2">
      <Button asChild><Link href="/saved"><Bookmark /> Saved notices</Link></Button>
      {identity.provider === "clerk" ? <ClerkProvider><ReaderSignOut /></ClerkProvider> : <SignOutButton />}
    </div> : <Button asChild><Link href="/reader/sign-in?next=%2Fsaved">Reader sign in</Link></Button>}
  </CardContent></Card></div>;
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { smtpConfigured } from "@/lib/identity-config";
import { hasLocalAuthSchema } from "@/lib/local-auth-schema";
import prismadb from "@/lib/prismadb";
import { getCurrentAdmin } from "@/lib/auth";
import UserForm from "./componenets/UserForm";

export default async function RegistrationPage() {
  if (await getCurrentAdmin()) redirect("/admin");
  const available = smtpConfigured() && await hasLocalAuthSchema().catch(() => false);
  const count = available ? await prismadb.admin.count().catch(() => null) : null;

  return <>
    <span className="mb-5 grid size-11 place-items-center rounded-xl bg-secondary"><ShieldCheck className="size-5" /></span>
    <h1 className="editorial text-[2.7rem] leading-tight">First admin setup</h1>
    {count === 0 ? <>
      <p className="mb-6 mt-2 text-sm text-muted-foreground">Create the first admin account for this notice board.</p><UserForm />
    </> : <>
      <p role={count === null ? "status" : undefined} className="mb-6 mt-2 text-sm text-muted-foreground">{count === null ? "Setup is temporarily unavailable. Please try again later." : "This notice board already has an admin account."}</p>
      <Button asChild><Link href="/sign-in">Back to sign in</Link></Button>
    </>}
  </>;
}

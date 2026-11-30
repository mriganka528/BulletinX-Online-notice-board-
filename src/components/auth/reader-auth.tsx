import Link from "next/link";
import { redirect } from "next/navigation";
import { ClerkProvider, SignIn, SignUp } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { BrandMark } from "@/components/board/brand";
import { Button } from "@/components/ui/button";
import { clerkConfigured } from "@/lib/identity-config";

function nextReaderPath(next: unknown) {
  if (typeof next !== "string" || /[\\\u0000-\u0020]/.test(next)) return "/saved";
  return /^\/(?:saved\/?|notices(?:\/[\w-]+)?)(?:\?.*)?$/.test(next) ? next : "/saved";
}

export async function ReaderAuth({ next, register = false }: { next?: string; register?: boolean }) {
  const nextPath = nextReaderPath(next);
  const configured = clerkConfigured();
  if (configured && (await auth()).userId) redirect(nextPath);
  const query = "?next=" + encodeURIComponent(nextPath);
  const appearance = {
    variables: {
      colorPrimary: "hsl(var(--primary))", colorText: "hsl(var(--foreground))",
      colorBackground: "hsl(var(--card))", colorInputBackground: "hsl(var(--background))",
      colorInputText: "hsl(var(--foreground))",
    },
    elements: { rootBox: "w-full", cardBox: "w-full shadow-none", card: "w-full p-0 shadow-none", header: "hidden", footerAction: "hidden" },
  };

  return <>
    <BrandMark className="mb-4 size-14" />
    <h1 className="editorial text-4xl">{register ? "Create a reader account" : "Sign in to save notices"}</h1>
    <p className="mb-6 mt-2 text-sm text-muted-foreground">Keep your saved notices together across devices.</p>
    {configured ? <>
      <ClerkProvider>
        {register ? <SignUp routing="path" path="/reader/sign-up" signInUrl={"/reader/sign-in" + query}
          forceRedirectUrl={nextPath} appearance={appearance} /> :
          <SignIn routing="path" path="/reader/sign-in" signUpUrl={"/reader/sign-up" + query}
            forceRedirectUrl={nextPath} appearance={appearance} />}
      </ClerkProvider>
      <Button asChild variant="link" className="mt-2 pl-0">
        <Link href={(register ? "/reader/sign-in" : "/reader/sign-up") + query}>{register ? "Already have an account? Sign in" : "Create a reader account"}</Link>
      </Button>
    </> : <p className="text-sm text-muted-foreground">Reader sign-in is currently unavailable.</p>}
    <Button asChild variant="ghost" className="mt-2"><Link href={nextPath}>Back to the board</Link></Button>
  </>;
}

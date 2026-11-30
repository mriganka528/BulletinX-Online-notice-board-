import Image from "next/image";
import type { ComponentProps } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl border border-[#ddd6eb] bg-[#faf7ff] p-1.5 shadow-sm", className)}>
      <Image src="/assets/bulletinx-mark.webp" alt="" width={96} height={80} unoptimized className="size-full object-contain" />
    </span>
  );
}

type BrandProps = Omit<ComponentProps<typeof Link>, "href" | "children"> & { href?: string; inverse?: boolean; compact?: boolean };

export function Brand({ href = "/", inverse = false, compact = false, className, ...props }: BrandProps) {
  return (
    <Link href={href} className={cn("inline-flex w-fit items-center gap-2.5 rounded-md text-lg font-bold tracking-[-0.055em]", className)} {...props}
      aria-label={href === "/admin" ? "BulletinX workspace home" : "BulletinX home"}>
      <BrandMark />
      {!compact && <span>Bulletin<span className={inverse ? "text-[var(--panel-accent)]" : "text-primary"}>X</span></span>}
    </Link>
  );
}

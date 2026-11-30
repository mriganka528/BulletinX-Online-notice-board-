import { SiteShell } from "@/components/board/site-shell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}

import { SiteShell } from "@/components/board/site-shell";

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}

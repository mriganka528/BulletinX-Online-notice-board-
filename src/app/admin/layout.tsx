import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Toaster } from "react-hot-toast";
import { QuickFindProvider } from "@/components/board/quick-find";
import { getWorkspaceContext } from "@/lib/workspaces";
import Navbar from "./components/Navbar";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const teamWorkspace = await getWorkspaceContext();
  if (!teamWorkspace) redirect("/sign-in");

  const { admin, name, selected, enabled, teams } = teamWorkspace;
  const workspace = (
    <QuickFindProvider scope="admin">
      <div className="workspace-frame min-h-screen">
        <Navbar current={{ id: selected?.id ?? "", name }} teams={[{ id: "", name: "General board" }, ...teams.map(({ id, name }) => ({ id, name }))]}
          enabled={enabled} clerk={admin.provider === "clerk"} name={[admin.firstName, admin.lastName].filter(Boolean).join(" ")} />
        <main id="main-content" className="mx-auto w-full min-w-0 max-w-[1490px] px-4 py-6 sm:px-8 sm:py-9 lg:col-start-2 lg:px-10">
          {children}
          <Toaster position="top-right" />
        </main>
      </div>
    </QuickFindProvider>
  );
  return admin.provider === "clerk" ? <ClerkProvider>{workspace}</ClerkProvider> : workspace;
}

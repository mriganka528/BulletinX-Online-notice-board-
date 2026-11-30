import { ReaderAuth } from "@/components/auth/reader-auth";

export const metadata = { title: "Create a reader account" };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return <ReaderAuth next={(await searchParams).next} register />;
}

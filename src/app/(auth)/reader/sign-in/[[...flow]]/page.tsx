import { ReaderAuth } from "@/components/auth/reader-auth";

export const metadata = { title: "Reader sign in" };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return <ReaderAuth next={(await searchParams).next} />;
}

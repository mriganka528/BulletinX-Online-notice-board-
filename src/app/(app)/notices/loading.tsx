import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return <div className="page-wrap pt-12" aria-label="Loading notices" role="status">
    <Skeleton className="mb-4 h-4 w-32" /><Skeleton className="mb-8 h-14 w-2/3 max-w-[22rem]" />
    <div className="grid gap-8 lg:grid-cols-[1fr_318px]"><div className="space-y-4">
      <Skeleton className="h-24 w-full" />
      {[0, 1, 2].map((item) => <Skeleton key={item} className="h-24 w-full" />)}
    </div><Skeleton className="hidden h-72 w-full lg:block" /></div>
  </div>;
}

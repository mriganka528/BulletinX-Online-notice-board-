import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return <div className="space-y-5" role="status" aria-label="Loading workspace">
    <Skeleton className="h-11 w-56" /><Skeleton className="h-4 w-3/4 max-w-80" />
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-28" />)}</div>
    <Skeleton className="h-52" />
  </div>;
}

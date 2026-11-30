"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function NoticeError({ reset }: { reset: () => void }) {
  return <div className="page-wrap py-12"><Card className="shadow-none"><CardContent className="space-y-4 p-7">
    <h1 className="editorial text-4xl">Notice temporarily unavailable</h1>
    <p className="text-muted-foreground">Try refreshing this view in a moment.</p>
    <div className="flex flex-wrap gap-2"><Button onClick={reset}>Try again</Button><Button asChild variant="outline"><Link href="/notices">Back to notice board</Link></Button></div>
  </CardContent></Card></div>;
}

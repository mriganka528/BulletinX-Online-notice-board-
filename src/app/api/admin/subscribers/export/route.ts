import prismadb from "@/lib/prismadb";
import { getCurrentAdmin } from "@/lib/auth";

function cell(value: string) {
  const safe = /^[\s\u0000-\u001f]*[=+\-@]/.test(value) || /^[\t\r\n]/.test(value) ? "'" + value : value;
  return '"' + safe.replace(/"/g, '""') + '"';
}

export async function GET() {
  if (!await getCurrentAdmin()) return new Response("Authentication required", { status: 401 });
  const encoder = new TextEncoder();
  let cursor: string | undefined;
  let first = true;

  const stream = new ReadableStream({
    async pull(controller) {
      if (first) {
        first = false;
        controller.enqueue(encoder.encode("\uFEFFName,Email,Joined (UTC)\r\n"));
        return;
      }
      try {
        const rows = await prismadb.subscriber.findMany({
          select: { id: true, name: true, email: true, createdAt: true },
          where: cursor ? { id: { gt: cursor } } : undefined, orderBy: { id: "asc" }, take: 500,
        });
        if (rows.length) {
          cursor = rows.at(-1)?.id;
          controller.enqueue(encoder.encode(rows.map((row) => [row.name, row.email, row.createdAt.toISOString()].map(cell).join(",")).join("\r\n") + "\r\n"));
        }
        if (rows.length < 500) controller.close();
      } catch (error) { controller.error(error); }
    },
  });
  return new Response(stream, { headers: {
    "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="bulletinx-subscribers.csv"',
    "Cache-Control": "private, no-store",
  } });
}

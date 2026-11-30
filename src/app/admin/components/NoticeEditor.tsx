"use client";

import dynamic from "next/dynamic";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Eye, FileText, Paperclip, Pin } from "lucide-react";
import type { Notice } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { CategoryBadge } from "@/components/board/notice-row";
import { categoryLabels, statusLabels } from "@/lib/notice-presentation";

import { Skeleton } from "@/components/ui/skeleton";

const FileUpload = dynamic(() => import("./FileUpload"), { ssr: false, loading: () => <Skeleton className="h-16" /> });
const templates = {
  exam: { title: "Examination timetable", category: "FinalExam", content: "Programmes affected:\n\nExam dates and reporting times:\n\nWhat to bring:\n\nQuestions or timetable conflicts:" },
  event: { title: "Campus event", category: "Events", content: "Who can attend:\n\nVenue:\n\nRegistration details:\n\nContact:" },
  opportunity: { title: "Student opportunity", category: "Career", content: "Who can apply:\n\nHow to apply:\n\nApplication requirements:\n\nContact:" },
} as const;

type Props = { notice?: Omit<Notice, "teamId">; duplicate?: boolean; publishing: boolean; workspaceTeamId: string };

function localTimestamp(value?: Date | null) {
  return value ? new Date(value).toISOString().slice(0, 16) : "";
}

export function NoticeEditor({ notice, duplicate = false, publishing, workspaceTeamId }: Props) {
  const router = useRouter();
  const editing = Boolean(notice && !duplicate);
  const [title, setTitle] = useState(notice ? (duplicate ? ("Copy of " + notice.title).slice(0, 200) : notice.title) : "");
  const [content, setContent] = useState(notice?.content || "");
  const [category, setCategory] = useState<Notice["category"]>(notice?.category || "Academic");
  const [status, setStatus] = useState<Notice["status"]>(editing && notice ? notice.status : "DRAFT");
  const [priority, setPriority] = useState<Notice["priority"]>(notice?.priority || "Medium");
  const [pinned, setPinned] = useState(editing && Boolean(notice?.pinned));
  const [fileUrl, setFileUrl] = useState(notice?.noticeURL || "");
  const [showUpload, setShowUpload] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pendingTemplate, setPendingTemplate] = useState<keyof typeof templates>();

  function applyTemplate(key: keyof typeof templates) {
    const template = templates[key];
    setTitle(template.title);
    setContent(template.content);
    setCategory(template.category);
    setPendingTemplate(undefined);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    try {
      for (const key of ["publishAt", "expiresAt", "eventAt"]) {
        const value = form.get(key);
        form.set(key, typeof value === "string" && value ? new Date(value + "Z").toISOString() : "");
      }
        form.set("category", category);
      form.set("workspaceTeamId", workspaceTeamId);
      form.set("priority", priority);
      form.set("status", status);
      form.set("pinned", String(pinned));
      form.set("fileUrl", fileUrl);
      const url = editing && notice ? "/api/update-notice?id=" + encodeURIComponent(notice.id) : "/api/upload-notice";
      const response = await fetch(url, { method: editing ? "PATCH" : "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not save the notice.");
      router.push("/admin/notices/" + encodeURIComponent((result.notice ?? result.newNotice).id));
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save the notice.");
      setBusy(false);
    }
  }

  const statusAction = status === "DRAFT" ? "Save draft" : status === "SCHEDULED" ? "Schedule notice" : status === "ARCHIVED" ? "Archive notice" : "Publish notice";

  return <>
  <form onSubmit={submit} aria-busy={busy} className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
    <div className="space-y-5">
      <Card className="shadow-none">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0 pb-4">
          <CardTitle className="flex items-center gap-2 text-lg"><FileText className="size-4 text-muted-foreground" /> Notice content</CardTitle>
          {!notice && <Select onValueChange={(key: keyof typeof templates) => {
            if (title.trim() || content.trim()) setPendingTemplate(key);
            else applyTemplate(key);
          }}><SelectTrigger aria-label="Use a template" className="w-auto min-w-36"><SelectValue placeholder="Use a template" /></SelectTrigger>
            <SelectContent><SelectItem value="exam">Exam timetable</SelectItem><SelectItem value="event">Campus event</SelectItem><SelectItem value="opportunity">Student opportunity</SelectItem></SelectContent>
          </Select>}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5"><Label htmlFor="editor-title">Title</Label><Input id="editor-title" name="title" value={title} onChange={(event) => setTitle(event.target.value)} minLength={3} maxLength={200} placeholder="e.g. End-semester examination timetable" required /></div>
          <div className="space-y-1.5">
            <Label htmlFor="editor-content">Message</Label><Textarea id="editor-content" name="content" value={content} onChange={(event) => setContent(event.target.value)} minLength={5} maxLength={50000} rows={12} placeholder="Include the dates, locations, and actions readers need." required />
            <p className="text-right text-xs text-muted-foreground">{content.length.toLocaleString("en")} characters</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="editor-category">Topic</Label><Select value={category} onValueChange={(value: Notice["category"]) => setCategory(value)}><SelectTrigger id="editor-category"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(categoryLabels).map(([id, label]) => <SelectItem key={id} value={id}>{label}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-1.5"><Label htmlFor="editor-priority">Priority</Label><Select value={priority} onValueChange={(value: Notice["priority"]) => setPriority(value)}><SelectTrigger id="editor-priority"><SelectValue /></SelectTrigger><SelectContent>{["High", "Medium", "Low"].map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select></div>
          </div>
        </CardContent>
      </Card>
      <Card className="shadow-none"><CardHeader className="pb-4"><CardTitle className="flex items-center gap-2 text-lg"><Paperclip className="size-4 text-muted-foreground" /> Attachment</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5"><Label htmlFor="attachment-url">Attachment URL <span className="font-normal text-muted-foreground">(optional)</span></Label><Input id="attachment-url" type="url" maxLength={2048} value={fileUrl} onChange={(event) => setFileUrl(event.target.value)} placeholder="https://" /></div>
          {process.env.NEXT_PUBLIC_CLOUDINARY_PRESET_NAME && (showUpload ? <FileUpload onChange={(value) => { setFileUrl(value); setShowUpload(false); }} /> :
            <Button variant="outline" type="button" onClick={() => setShowUpload(true)}>Upload a file</Button>)}
        </CardContent>
      </Card>
    </div>
    <Card className="shadow-none"><CardHeader className="pb-4"><CardTitle className="flex items-center gap-2 text-lg"><CalendarClock className="size-4 text-muted-foreground" />Publishing</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5"><Label htmlFor="editor-status">Status</Label><Select value={status} onValueChange={(value: Notice["status"]) => setStatus(value)}><SelectTrigger id="editor-status"><SelectValue /></SelectTrigger>
          <SelectContent>{(["DRAFT", "ACTIVE", "SCHEDULED", "ARCHIVED"] as const).filter((value) => publishing || value !== "SCHEDULED" || status === "SCHEDULED").map((value) => <SelectItem key={value} value={value}>{statusLabels[value]}</SelectItem>)}</SelectContent>
        </Select></div>
        {publishing && status === "SCHEDULED" && <div className="space-y-1.5"><Label htmlFor="editor-publish">Publish on</Label><Input id="editor-publish" name="publishAt" type="datetime-local" defaultValue={localTimestamp(editing ? notice?.publishAt : null)} required /></div>}
        {publishing ? <>
        <div className="space-y-1.5"><Label htmlFor="editor-expiry">Hide after <span className="font-normal text-muted-foreground">(optional)</span></Label><Input id="editor-expiry" name="expiresAt" type="datetime-local" defaultValue={localTimestamp(editing ? notice?.expiresAt : null)} /></div>
        <div className="space-y-1.5"><Label htmlFor="editor-event">Event or deadline <span className="font-normal text-muted-foreground">(optional)</span></Label><Input id="editor-event" name="eventAt" type="datetime-local" defaultValue={localTimestamp(editing ? notice?.eventAt : null)} /><p className="text-xs leading-relaxed text-muted-foreground">Publishing, expiry, and event times are in UTC. Readers can add the event or deadline to their calendar.</p></div>
        <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/60 p-3"><Label htmlFor="editor-pin" className="flex items-center gap-2"><Pin className="size-4 text-muted-foreground" /> Pin on the public board</Label><Switch id="editor-pin" checked={pinned} onCheckedChange={setPinned} /></div>
        </> : <p className="text-xs leading-relaxed text-muted-foreground">Scheduling, pinning, expiry, and calendar links require the publishing database update.</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="grid gap-2 border-t pt-4">
          <Dialog><DialogTrigger asChild><Button type="button" variant="outline"><Eye /> Preview notice</Button></DialogTrigger>
            <DialogContent className="max-h-[85dvh] overflow-auto sm:max-w-lg">
              <DialogTitle>Notice preview</DialogTitle><DialogDescription>This shows how the title and message will appear to readers.</DialogDescription>
              <article className="mt-3 rounded-lg border bg-background p-5">
                <CategoryBadge category={category} /><h2 className="editorial my-3 break-words text-3xl">{title || "Untitled notice"}</h2>
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{content || "Your notice message will appear here."}</p>
              </article>
            </DialogContent>
          </Dialog>
          <Button type="submit" disabled={busy}>{busy ? "Saving…" : editing && status === notice?.status && status !== "DRAFT" ? "Save changes" : statusAction}</Button>
        </div>
      </CardContent>
    </Card>
  </form>
  <AlertDialog open={Boolean(pendingTemplate)} onOpenChange={(open) => { if (!open) setPendingTemplate(undefined); }}>
    <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Replace your notice text?</AlertDialogTitle><AlertDialogDescription>The template will replace the title, message, and topic in this editor.</AlertDialogDescription></AlertDialogHeader>
      <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><Button type="button" onClick={() => { if (pendingTemplate) applyTemplate(pendingTemplate); }}>Use template</Button></AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
  </>;
}

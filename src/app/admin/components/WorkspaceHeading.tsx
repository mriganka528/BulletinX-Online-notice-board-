export function WorkspaceHeading({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return <header className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
    <div>
      <h1 className="workspace-title">{title}</h1>
      {description && <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p>}
    </div>
    {children}
  </header>;
}

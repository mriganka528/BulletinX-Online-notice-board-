"use client";

import { useCallback, useLayoutEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Check, Monitor, Moon, Palette, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const palettes = [
  { id: "violet", label: "Violet", swatch: "linear-gradient(140deg,#261744 30%,#7753b9 62%,#e5d1ff)" },
  { id: "ink", label: "Midnight", swatch: "linear-gradient(140deg,#142448 30%,#315b9d 62%,#c7dbff)" },
  { id: "ember", label: "Ember", swatch: "linear-gradient(140deg,#351b25 30%,#a24a3a 62%,#fcd0ad)" },
  { id: "rose", label: "Rosewood", swatch: "linear-gradient(140deg,#39172f 30%,#9b386a 62%,#f8cde1)" },
] as const;
type PaletteId = typeof palettes[number]["id"];
const modes = [
  { value: "light", label: "Light", icon: Sun }, { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;
const changeEvent = "bulletinx:theme";
const fallback = () => "violet" as PaletteId;
const current = { admin: "violet", public: "violet" } as Record<"admin" | "public", PaletteId>;
const keyFor = (scope: string) => "bulletinx:palette:" + scope;
const scopeFor = (path: string): keyof typeof current => path === "/admin" || path.startsWith("/admin/") ? "admin" : "public";

function read(scope: keyof typeof current): PaletteId {
  try {
    const value = localStorage.getItem(keyFor(scope));
    return palettes.find((palette) => palette.id === value)?.id ?? current[scope];
  } catch { return current[scope]; }
}

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(changeEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(changeEvent, listener);
  };
}

function usePalette() {
  const scope = scopeFor(usePathname());
  const snapshot = useCallback(() => read(scope), [scope]);
  return { scope, selected: useSyncExternalStore(subscribe, snapshot, fallback) };
}

export function PaletteSync() {
  const { scope, selected } = usePalette();
  useLayoutEffect(() => {
    document.documentElement.dataset.palette = read(scope);
  }, [scope, selected]);
  return null;
}

export function AppearanceOptions({ darkSurface = false }: { darkSurface?: boolean }) {
  const { scope, selected } = usePalette();
  const { theme, setTheme } = useTheme();

  function select(palette: PaletteId) {
    current[scope] = palette;
    try { localStorage.setItem(keyFor(scope), palette); } catch { /* This tab can still change palettes. */ }
    document.documentElement.dataset.palette = palette;
    window.dispatchEvent(new Event(changeEvent));
  }

  return <div className={cn("space-y-3", darkSurface ? "text-white" : "text-foreground")}>
    <div>
      <p className={cn("mb-2 text-xs font-semibold", darkSurface ? "text-white/75" : "text-muted-foreground")}>Color palette</p>
      <div role="group" aria-label="Color palette" className="grid grid-cols-2 gap-2">
        {palettes.map(({ id, label, swatch }) => <Button key={id} type="button" variant="outline" aria-pressed={selected === id}
          onClick={() => select(id)} className={cn("h-auto flex-col items-stretch gap-1 text-left p-1.5 shadow-none",
            darkSurface ? "border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white aria-pressed:border-white/65" : "bg-card aria-pressed:border-primary aria-pressed:bg-secondary/60")}>
          <span aria-hidden className="h-6 w-full rounded-[5px]" style={{ background: swatch }} />
          <span className="flex items-center justify-between gap-1 px-0.5 text-[0.68rem]">
            {label}{selected === id && <Check className="size-3 shrink-0" />}
          </span>
        </Button>)}
      </div>
    </div>
    <div>
      <p className={cn("mb-2 text-xs font-semibold", darkSurface ? "text-white/75" : "text-muted-foreground")}>Display mode</p>
      <div role="group" aria-label="Display mode" className="flex gap-1.5">
        {modes.map(({ value, label, icon: Icon }) => <Button key={value} type="button" variant="outline" size="sm"
          suppressHydrationWarning aria-pressed={theme === value} onClick={() => setTheme(value)}
          className={cn("h-8 min-w-0 flex-1 gap-1 px-1.5 text-[0.67rem] shadow-none",
            darkSurface ? "border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white aria-pressed:border-white/65" : "aria-pressed:bg-secondary")}>
          <Icon className="size-3.5 shrink-0" />{label}
        </Button>)}
      </div>
    </div>
  </div>;
}

export function ThemePicker() {
  return <Popover>
    <PopoverTrigger asChild>
      <Button type="button" size="icon" variant="ghost" title="Appearance" aria-label="Appearance" className="shrink-0"><Palette /></Button>
    </PopoverTrigger>
    <PopoverContent align="end" aria-label="Appearance settings" className="w-64 rounded-xl p-4">
      <p className="mb-3 font-semibold">Appearance</p><AppearanceOptions />
    </PopoverContent>
  </Popover>;
}

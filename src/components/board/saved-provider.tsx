"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { NoticeCategory } from "@/lib/notice-presentation";

type Entry = { id: string; notice: { title: string; content: string; category: NoticeCategory; date: string } | null };
type State = { status: "loading" | "guest" | "synced" | "pending" | "unavailable" | "error"; entries: Entry[] };
type Action = { action: "save" | "remove"; id: string } | { action: "import"; ids: string[] };
type SavedContextValue = State & { change: (action: Action) => Promise<void>; refresh: () => void };

const context = createContext<SavedContextValue>({
  status: "unavailable", entries: [], change: async () => {}, refresh: () => {},
});

export function SavedProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ status: "loading", entries: [] });
  const request = useRef<AbortController | null>(null);
  const busy = useRef(false);

  const refresh = useCallback(async () => {
    if (busy.current) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    try {
      const result = await fetch("/api/public/bookmarks", { signal: controller.signal, cache: "no-store" });
      if (!result.ok) throw new Error();
      const next: State = await result.json();
      if (!controller.signal.aborted) setState(next);
    } catch {
      if (!controller.signal.aborted) setState({ status: "error", entries: [] });
    }
  }, []);

  useEffect(() => {
    void refresh();
    window.addEventListener("focus", refresh);
    return () => {
      request.current?.abort();
      window.removeEventListener("focus", refresh);
    };
  }, [refresh]);

  async function change(action: Action) {
    if (busy.current) throw new Error("Another bookmark is being updated.");
    busy.current = true;
    request.current?.abort();
    try {
      const response = await fetch("/api/public/bookmarks", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(action),
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 401) setState({ status: "guest", entries: [] });
        throw new Error(result.message || "Could not update saved notices.");
      }
      setState(result);
    } finally {
      busy.current = false;
    }
  }

  return <context.Provider value={{ ...state, change, refresh }}>{children}</context.Provider>;
}

export function useSavedNotices() {
  return useContext(context);
}

export function readPreviousBookmarks() {
  try {
    const value: unknown = JSON.parse(localStorage.getItem("bulletinx:saved-v1") ?? "[]");
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((item): item is string => typeof item === "string" && /^[\w-]{1,100}$/.test(item)))].slice(0, 100);
  } catch { return []; }
}

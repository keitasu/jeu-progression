import { useCallback, useEffect, useState } from "react";
import type { ProgressionState } from "../types";

export function useProgression() {
  const [state, setState] = useState<ProgressionState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const fetchState = useCallback(async () => {
    try {
      let res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) {
        // Fallback for static `vite preview` build
        res = await fetch("/state.json", { cache: "no-store" });
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as ProgressionState;
      setState(data);
      setError(null);
      setLastSyncedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load progression state");
    }
  }, []);

  useEffect(() => {
    void fetchState();
    const hot = (import.meta as unknown as { hot?: { on: (event: string, cb: () => void) => void; off: (event: string, cb: () => void) => void } }).hot;
    if (hot) {
      const handler = () => {
        void fetchState();
      };
      hot.on("progression:update", handler);
      return () => hot.off("progression:update", handler);
    }
    return undefined;
  }, [fetchState]);

  return { state, error, lastSyncedAt, refresh: fetchState };
}

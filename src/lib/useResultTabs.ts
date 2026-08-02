import { useState } from "react";

export type ResultTab = {
  id: string;
  path: string[];
  value: string;
};

export type UseResultTabsResult = {
  results: ResultTab[];
  activeId: string | null;
  addResult: (path: string[], value: string) => void;
  selectTab: (id: string) => void;
  closeTab: (id: string) => void;
};

export function useResultTabs(): UseResultTabsResult {
  const [results, setResults] = useState<ResultTab[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const addResult = (path: string[], value: string) => {
    const id = crypto.randomUUID();
    setResults((prev) => [...prev, { id, path, value }]);
    setActiveId(id);
  };

  const selectTab = (id: string) => {
    setActiveId(id);
  };

  const closeTab = (id: string) => {
    const idx = results.findIndex((r) => r.id === id);
    if (idx === -1) return;
    const next = [...results.slice(0, idx), ...results.slice(idx + 1)];
    setResults(next);
    if (id === activeId) {
      const fallback = next[idx - 1] ?? next[idx] ?? null;
      setActiveId(fallback ? fallback.id : null);
    }
  };

  return { results, activeId, addResult, selectTab, closeTab };
}

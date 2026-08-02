import { cn } from "@/lib/utils";
import type { ResultTab } from "@/lib/useResultTabs";

type ResultsTabsProps = {
  results: ResultTab[];
  activeId: string | null;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
};

export function ResultsTabs({ results, activeId, onSelectTab, onCloseTab }: ResultsTabsProps) {
  const active = results.find((r) => r.id === activeId) ?? null;

  return (
    <aside className="flex w-72 flex-col border-l border-border bg-muted/30">
      <div className="mb-2 px-4 pt-4">
        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Results
        </h2>
      </div>
      <div className="flex flex-wrap gap-1 border-b border-border px-3 pb-3">
        {results.map((r) => {
          const label = r.path[r.path.length - 1] ?? r.value;
          const isActive = r.id === activeId;
          return (
            <span
              key={r.id}
              onAuxClick={(e) => {
                if (e.button === 1) {
                  e.preventDefault();
                  onCloseTab(r.id);
                }
              }}
              onMouseDown={(e) => {
                if (e.button === 1) e.preventDefault();
              }}
              className={cn(
                "flex items-center gap-1 rounded px-2 py-1 text-xs transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <button
                type="button"
                onClick={() => onSelectTab(r.id)}
                className="max-w-28 truncate"
              >
                {label}
              </button>
              <button
                type="button"
                aria-label={`Close ${label}`}
                onClick={() => onCloseTab(r.id)}
                className={cn(
                  "leading-none opacity-70 hover:opacity-100",
                  isActive ? "text-primary-foreground" : "text-muted-foreground",
                )}
              >
                ×
              </button>
            </span>
          );
        })}
        {results.length === 0 && (
          <span className="text-muted-foreground px-1 py-1 text-xs italic">
            No results yet
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        {active ? (
          <>
            <div className="text-muted-foreground mb-1 text-xs uppercase">Selected</div>
            <div className="font-mono text-sm">{active.path.join(" › ")}</div>
            <div className="mt-1 text-base">{active.value}</div>
          </>
        ) : (
          <div className="text-muted-foreground text-sm italic">No result selected</div>
        )}
      </div>
    </aside>
  );
}

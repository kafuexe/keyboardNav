import { cn } from "@/lib/utils";
import type { Level } from "@/lib/useTreeNav";

type BreadcrumbPanelProps = {
  path: string[];
  activeLevel: Level;
  onJumpTo: (pathIndex: number) => void;
  onPick: (key: string) => void;
};

export function BreadcrumbPanel({ path, activeLevel, onJumpTo, onPick }: BreadcrumbPanelProps) {
  const trail = ["Categories", ...path];

  return (
    <div className="flex w-72 flex-col gap-2 border-r border-border p-4">
      <nav aria-label="Breadcrumb" className="mb-1 flex flex-wrap items-center gap-1 text-xs">
        {trail.map((label, i) => {
          const isCurrent = i === trail.length - 1;
          return (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <span className="text-muted-foreground">›</span>}
              {isCurrent ? (
                <span className="font-semibold text-foreground">{label}</span>
              ) : (
                <button
                  type="button"
                  onClick={() => onJumpTo(i)}
                  className="text-muted-foreground hover:text-foreground hover:underline"
                >
                  {label}
                </button>
              )}
            </span>
          );
        })}
      </nav>
      {activeLevel.query && (
        <div className="text-muted-foreground -mt-1 mb-1 font-mono text-xs">
          "{activeLevel.query}"
        </div>
      )}
      <ul className="flex flex-col gap-0.5">
        {activeLevel.entries.map(([key, value], i) => {
          const isLeaf = typeof value === "string";
          const indexLabel = i < 9 ? String(i + 1) : i === 9 ? "0" : null;
          const isCursor = activeLevel.cursorIndex === i;
          return (
            <li key={key}>
              <button
                type="button"
                onClick={() => onPick(key)}
                className={cn(
                  "flex w-full items-center gap-2 rounded px-2 py-1 text-left text-sm transition-colors",
                  "hover:bg-accent hover:text-accent-foreground",
                  isCursor && "bg-accent text-accent-foreground ring-1 ring-ring",
                )}
              >
                {indexLabel && (
                  <kbd className="bg-muted text-muted-foreground inline-flex h-5 w-5 items-center justify-center rounded font-mono text-xs">
                    {indexLabel}
                  </kbd>
                )}
                <span className="flex-1">{key}</span>
                {isLeaf ? (
                  <span className="text-muted-foreground text-xs italic">leaf</span>
                ) : (
                  <span className="text-muted-foreground">›</span>
                )}
              </button>
            </li>
          );
        })}
        {activeLevel.entries.length === 0 && (
          <li className="text-muted-foreground px-2 py-1 text-xs italic">
            No matches
          </li>
        )}
      </ul>
    </div>
  );
}

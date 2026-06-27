import { cn } from "@/lib/utils";
import type { TreeNode } from "@/lib/consts";

type SidebarProps = {
  entries: [string, TreeNode][];
  query: string;
  isActive: boolean;
  chosenKey: string | undefined;
  cursorIndex: number | null;
  onPick: (key: string) => void;
};

export function Sidebar({ entries, query, isActive, chosenKey, cursorIndex, onPick }: SidebarProps) {
  return (
    <aside className="flex w-56 flex-col gap-1 border-r border-border bg-muted/30 p-4">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Categories
        </h2>
        {isActive && query && (
          <span className="text-muted-foreground font-mono text-xs">
            "{query}"
          </span>
        )}
      </div>
      <ul className="flex flex-col gap-0.5">
        {entries.map(([key], i) => {
          const indexLabel = i < 9 ? String(i + 1) : i === 9 ? "0" : null;
          const isChosen = key === chosenKey;
          const isCursor = isActive && cursorIndex === i;
          return (
            <li key={key}>
              <button
                type="button"
                onClick={() => onPick(key)}
                className={cn(
                  "flex w-full items-center gap-2 rounded px-2 py-1 text-left text-sm transition-colors",
                  "hover:bg-accent hover:text-accent-foreground",
                  isChosen && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground font-semibold",
                  !isChosen && isCursor && "bg-accent text-accent-foreground ring-1 ring-ring",
                )}
              >
                {indexLabel && (
                  <kbd
                    className={cn(
                      "inline-flex h-5 w-5 items-center justify-center rounded font-mono text-xs",
                      isChosen
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {indexLabel}
                  </kbd>
                )}
                <span className="flex-1">{key}</span>
                <span className={isChosen ? "text-primary-foreground" : "text-muted-foreground"}>›</span>
              </button>
            </li>
          );
        })}
        {entries.length === 0 && (
          <li className="text-muted-foreground px-2 py-1 text-xs italic">
            No matches
          </li>
        )}
      </ul>
    </aside>
  );
}

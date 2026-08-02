import { cn } from "@/lib/utils";

export type NavMode = "columns" | "tabs" | "breadcrumb";

type TopBarProps = {
  mode: NavMode;
  onModeChange: (mode: NavMode) => void;
};

const MODES: { value: NavMode; label: string }[] = [
  { value: "columns", label: "Columns" },
  { value: "tabs", label: "Tabs" },
  { value: "breadcrumb", label: "Breadcrumb" },
];

export function TopBar({ mode, onModeChange }: TopBarProps) {
  return (
    <div className="flex items-center gap-1 border-b border-border p-2">
      {MODES.map((m) => (
        <button
          key={m.value}
          type="button"
          onClick={() => onModeChange(m.value)}
          aria-pressed={mode === m.value}
          className={cn(
            "rounded px-3 py-1 text-sm font-medium transition-colors",
            mode === m.value
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
          )}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}

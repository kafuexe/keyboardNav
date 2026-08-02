import { useState } from "react";
import { TreeCascade } from "@/components/TreeCascade";
import { MOCK_OBJECT } from "@/lib/consts";
import { useTreeNav } from "@/lib/useTreeNav";

export function NavColumns() {
  const [selected, setSelected] = useState<{ path: string[]; value: string } | null>(null);

  const { levels, pick } = useTreeNav(MOCK_OBJECT, (path, value) => {
    setSelected({ path, value });
  });

  return (
    <div className="flex flex-1">
      <TreeCascade levels={levels} onPick={pick} />
      <main className="flex flex-1 flex-col gap-2 p-6">
        <h1 className="text-lg font-semibold">Tree typeahead nav</h1>
        <p className="text-muted-foreground text-sm">
          Type a letter to narrow. Single match auto-drills. <kbd>1-9</kbd>/<kbd>0</kbd> picks first 10.
          <br />
          <kbd>↑</kbd>/<kbd>↓</kbd> move cursor, <kbd>↵</kbd>/<kbd>→</kbd> open, <kbd>←</kbd> back, <kbd>Esc</kbd> reset. Click works too.
        </p>
        {selected && (
          <div className="border-border mt-4 rounded border p-4">
            <div className="text-muted-foreground mb-1 text-xs uppercase">
              Selected
            </div>
            <div className="font-mono text-sm">{selected.path.join(" › ")}</div>
            <div className="mt-1 text-base">{selected.value}</div>
          </div>
        )}
      </main>
    </div>
  );
}

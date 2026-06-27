import { useState } from "react";
import { HotkeysProvider } from "@tanstack/react-hotkeys";
import { Sidebar } from "@/components/Sidebar";
import { LevelPanel } from "@/components/LevelPanel";
import { MOCK_OBJECT } from "@/lib/consts";
import { useTreeNav } from "@/lib/useTreeNav";

function NavLayout() {
  const [selected, setSelected] = useState<{ path: string[]; value: string } | null>(null);

  const { levels, pick } = useTreeNav(MOCK_OBJECT, (path, value) => {
    setSelected({ path, value });
  });

  const rootLevel = levels[0];
  const childLevels = levels.slice(1);

  return (
    <div className="flex min-h-svh">
      {rootLevel && (
        <Sidebar
          entries={rootLevel.entries}
          query={rootLevel.query}
          isActive={rootLevel.isActive}
          chosenKey={rootLevel.chosenKey}
          cursorIndex={rootLevel.cursorIndex}
          onPick={(key) => pick(rootLevel.pathIndex, key)}
        />
      )}
      <div className="flex flex-1">
        <div className="flex">
          {childLevels.map((level) => (
            <LevelPanel
              key={level.pathIndex}
              parentKey={level.parentKey}
              entries={level.entries}
              query={level.query}
              isActive={level.isActive}
              chosenKey={level.chosenKey}
              cursorIndex={level.cursorIndex}
              onPick={(key) => pick(level.pathIndex, key)}
            />
          ))}
        </div>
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
    </div>
  );
}

export function App() {
  return (
    <HotkeysProvider>
      <NavLayout />
    </HotkeysProvider>
  );
}

export default App;

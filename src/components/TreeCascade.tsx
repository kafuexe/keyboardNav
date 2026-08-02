import { Sidebar } from "@/components/Sidebar";
import { LevelPanel } from "@/components/LevelPanel";
import type { Level } from "@/lib/useTreeNav";

type TreeCascadeProps = {
  levels: Level[];
  onPick: (pathIndex: number, key: string) => void;
};

export function TreeCascade({ levels, onPick }: TreeCascadeProps) {
  const rootLevel = levels[0];
  const childLevels = levels.slice(1);

  return (
    <div className="flex">
      {rootLevel && (
        <Sidebar
          entries={rootLevel.entries}
          query={rootLevel.query}
          isActive={rootLevel.isActive}
          chosenKey={rootLevel.chosenKey}
          cursorIndex={rootLevel.cursorIndex}
          onPick={(key) => onPick(rootLevel.pathIndex, key)}
        />
      )}
      {childLevels.map((level) => (
        <LevelPanel
          key={level.pathIndex}
          parentKey={level.parentKey}
          entries={level.entries}
          query={level.query}
          isActive={level.isActive}
          chosenKey={level.chosenKey}
          cursorIndex={level.cursorIndex}
          onPick={(key) => onPick(level.pathIndex, key)}
        />
      ))}
    </div>
  );
}

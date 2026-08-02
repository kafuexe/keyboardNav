import { BreadcrumbPanel } from "@/components/BreadcrumbPanel";
import { ResultsTabs } from "@/components/ResultsTabs";
import { MOCK_OBJECT } from "@/lib/consts";
import { useTreeNav } from "@/lib/useTreeNav";
import { useResultTabs } from "@/lib/useResultTabs";

export function NavBreadcrumb() {
  const { results, activeId, addResult, selectTab, closeTab } = useResultTabs();
  const { path, levels, pick, jumpTo } = useTreeNav(MOCK_OBJECT, addResult, {
    autoSelectFirstCursor: true,
  });
  const activeLevel = levels[levels.length - 1];

  return (
    <div className="flex flex-1">
      {activeLevel && (
        <BreadcrumbPanel
          path={path}
          activeLevel={activeLevel}
          onJumpTo={jumpTo}
          onPick={(key) => pick(activeLevel.pathIndex, key)}
        />
      )}
      <div className="flex-1" />
      <ResultsTabs
        results={results}
        activeId={activeId}
        onSelectTab={selectTab}
        onCloseTab={closeTab}
      />
    </div>
  );
}

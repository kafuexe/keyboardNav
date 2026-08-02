import { TreeCascade } from "@/components/TreeCascade";
import { ResultsTabs } from "@/components/ResultsTabs";
import { MOCK_OBJECT } from "@/lib/consts";
import { useTreeNav } from "@/lib/useTreeNav";
import { useResultTabs } from "@/lib/useResultTabs";

export function NavTabs() {
  const { results, activeId, addResult, selectTab, closeTab } = useResultTabs();
  const { levels, pick } = useTreeNav(MOCK_OBJECT, addResult, { autoSelectFirstCursor: true });

  return (
    <div className="flex flex-1">
      <TreeCascade levels={levels} onPick={pick} />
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

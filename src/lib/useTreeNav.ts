import { useState } from "react";
import { useHotkey, useHotkeys, type Hotkey } from "@tanstack/react-hotkeys";
import {
  reduce,
  initialState,
  entriesAt,
  filterByQuery,
  type NavInput,
  type NavState,
  type TreeNode,
} from "./treeNav";

export type Level = {
  pathIndex: number;
  parentKey: string | undefined;
  entries: [string, TreeNode][];
  query: string;
  isActive: boolean;
  chosenKey: string | undefined;
  cursorIndex: number | null;
};

export type UseTreeNavResult = {
  path: string[];
  query: string;
  cursor: number | null;
  levels: Level[];
  pick: (pathIndex: number, key: string) => void;
  jumpTo: (pathIndex: number) => void;
};

export type OnSelect = (path: string[], value: string) => void;

export type UseTreeNavOptions = {
  /** When true, an active level with no cursor shows/acts as if cursor were 0. */
  autoSelectFirstCursor?: boolean;
};

export function useTreeNav(
  tree: TreeNode,
  onSelect: OnSelect,
  options: UseTreeNavOptions = {},
): UseTreeNavResult {
  const [state, setState] = useState(initialState);
  const { autoSelectFirstCursor = false } = options;

  const dispatchInput = (input: NavInput) => {
    let effectiveState: NavState = state;
    if (input.type === "open" && autoSelectFirstCursor && state.cursor === null) {
      const visible = filterByQuery(entriesAt(tree, state.path), state.query);
      if (visible.length > 0) {
        effectiveState = { ...state, cursor: 0 };
      }
    }
    const out = reduce(effectiveState, input, tree);
    if (out.selectedLeaf) {
      onSelect(out.selectedLeaf.path, out.selectedLeaf.value);
    }
    setState(out.state);
  };

  const letterBindings = "abcdefghijklmnopqrstuvwxyz".split("").map((c) => ({
    hotkey: c.toUpperCase() as Hotkey,
    callback: () => dispatchInput({ type: "letter", char: c }),
  }));
  const digitBindings = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => ({
    hotkey: String(n) as Hotkey,
    callback: () => dispatchInput({ type: "digit", n: n === 0 ? 10 : n }),
  }));

  useHotkeys([...letterBindings, ...digitBindings]);
  useHotkey("Escape", () => dispatchInput({ type: "escape" }));
  useHotkey("ArrowLeft", () => dispatchInput({ type: "back" }));
  useHotkey("Backspace", () => dispatchInput({ type: "backspace" }));
  useHotkey("ArrowDown", () => dispatchInput({ type: "cursorDown" }));
  useHotkey("ArrowUp", () => dispatchInput({ type: "cursorUp" }));
  useHotkey("ArrowRight", () => dispatchInput({ type: "open" }));
  useHotkey("Enter", () => dispatchInput({ type: "open" }));

  const levels: Level[] = [];
  for (let i = 0; i <= state.path.length; i++) {
    const subPath = state.path.slice(0, i);
    const entries = entriesAt(tree, subPath);
    if (entries.length === 0) break;
    const isActive = i === state.path.length;
    const visible = isActive ? filterByQuery(entries, state.query) : entries;
    const cursorIndex = isActive
      ? state.cursor === null && autoSelectFirstCursor && visible.length > 0
        ? 0
        : state.cursor
      : null;
    levels.push({
      pathIndex: i,
      parentKey: i === 0 ? undefined : state.path[i - 1],
      entries: visible,
      query: isActive ? state.query : "",
      isActive,
      chosenKey: isActive ? undefined : state.path[i],
      cursorIndex,
    });
  }

  const pick = (pathIndex: number, key: string) => {
    dispatchInput({ type: "pick", pathIndex, key });
  };

  const jumpTo = (pathIndex: number) => {
    dispatchInput({ type: "jumpTo", pathIndex });
  };

  return { path: state.path, query: state.query, cursor: state.cursor, levels, pick, jumpTo };
}

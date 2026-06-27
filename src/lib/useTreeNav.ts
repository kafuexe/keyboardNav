import { useState } from "react";
import { useHotkey, useHotkeys, type Hotkey } from "@tanstack/react-hotkeys";
import {
  reduce,
  initialState,
  entriesAt,
  filterByQuery,
  type NavInput,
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
};

export type OnSelect = (path: string[], value: string) => void;

export function useTreeNav(tree: TreeNode, onSelect: OnSelect): UseTreeNavResult {
  const [state, setState] = useState(initialState);

  const dispatchInput = (input: NavInput) => {
    const out = reduce(state, input, tree);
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
    levels.push({
      pathIndex: i,
      parentKey: i === 0 ? undefined : state.path[i - 1],
      entries: visible,
      query: isActive ? state.query : "",
      isActive,
      chosenKey: isActive ? undefined : state.path[i],
      cursorIndex: isActive ? state.cursor : null,
    });
  }

  const pick = (pathIndex: number, key: string) => {
    dispatchInput({ type: "pick", pathIndex, key });
  };

  return { path: state.path, query: state.query, cursor: state.cursor, levels, pick };
}

import type { TreeNode } from "./consts";
export type { TreeNode };

export type NavState = {
  path: string[];
  query: string;
  cursor: number | null;
};

export type NavInput =
  | { type: "letter"; char: string }
  | { type: "digit"; n: number }
  | { type: "escape" }
  | { type: "back" }
  | { type: "backspace" }
  | { type: "cursorDown" }
  | { type: "cursorUp" }
  | { type: "open" }
  | { type: "pick"; pathIndex: number; key: string }
  | { type: "jumpTo"; pathIndex: number };

export type NavOutput = {
  state: NavState;
  selectedLeaf?: { path: string[]; value: string };
};

export const initialState: NavState = { path: [], query: "", cursor: null };

function isBranch(node: TreeNode): node is { [key: string]: TreeNode } {
  return typeof node === "object" && node !== null;
}

function getNodeAt(tree: TreeNode, path: string[]): TreeNode | undefined {
  let node: TreeNode = tree;
  for (const key of path) {
    if (!isBranch(node)) return undefined;
    if (!(key in node)) return undefined;
    node = node[key];
  }
  return node;
}

export function entriesAt(tree: TreeNode, path: string[]): [string, TreeNode][] {
  const node = getNodeAt(tree, path);
  if (!node || !isBranch(node)) return [];
  return Object.entries(node);
}

export function filterByQuery(
  entries: [string, TreeNode][],
  query: string,
): [string, TreeNode][] {
  if (query === "") return entries;
  const q = query.toLowerCase();
  return entries.filter(([k]) => k.toLowerCase().startsWith(q));
}

function selectEntry(
  parentPath: string[],
  entry: [string, TreeNode],
): NavOutput {
  const [key, value] = entry;
  if (isBranch(value)) {
    return { state: { path: [...parentPath, key], query: "", cursor: null } };
  }
  return {
    state: initialState,
    selectedLeaf: { path: [...parentPath, key], value },
  };
}

export function reduce(state: NavState, input: NavInput, tree: TreeNode): NavOutput {
  switch (input.type) {
    case "escape":
      return { state: initialState };

    case "back":
      if (state.path.length === 0) return { state };
      return { state: { path: state.path.slice(0, -1), query: "", cursor: null } };

    case "backspace": {
      if (state.query.length > 0) {
        return { state: { ...state, query: state.query.slice(0, -1), cursor: null } };
      }
      if (state.path.length === 0) return { state };
      return { state: { path: state.path.slice(0, -1), query: "", cursor: null } };
    }

    case "letter": {
      const nextQuery = state.query + input.char.toLowerCase();
      const visible = filterByQuery(entriesAt(tree, state.path), nextQuery);
      if (visible.length === 0) return { state };
      if (visible.length === 1) return selectEntry(state.path, visible[0]);
      return { state: { ...state, query: nextQuery, cursor: null } };
    }

    case "digit": {
      const visible = filterByQuery(entriesAt(tree, state.path), state.query);
      const idx = input.n - 1;
      if (idx < 0 || idx >= visible.length) return { state };
      return selectEntry(state.path, visible[idx]);
    }

    case "cursorDown": {
      const visible = filterByQuery(entriesAt(tree, state.path), state.query);
      if (visible.length === 0) return { state };
      const next = state.cursor === null ? 0 : (state.cursor + 1) % visible.length;
      return { state: { ...state, cursor: next } };
    }

    case "cursorUp": {
      const visible = filterByQuery(entriesAt(tree, state.path), state.query);
      if (visible.length === 0) return { state };
      const next =
        state.cursor === null
          ? visible.length - 1
          : (state.cursor - 1 + visible.length) % visible.length;
      return { state: { ...state, cursor: next } };
    }

    case "open": {
      if (state.cursor === null) return { state };
      const visible = filterByQuery(entriesAt(tree, state.path), state.query);
      if (state.cursor < 0 || state.cursor >= visible.length) return { state };
      return selectEntry(state.path, visible[state.cursor]);
    }

    case "pick": {
      const parentPath = state.path.slice(0, input.pathIndex);
      const entries = entriesAt(tree, parentPath);
      const entry = entries.find(([k]) => k === input.key);
      if (!entry) return { state };
      return selectEntry(parentPath, entry);
    }

    case "jumpTo":
      return { state: { path: state.path.slice(0, input.pathIndex), query: "", cursor: null } };
  }
}

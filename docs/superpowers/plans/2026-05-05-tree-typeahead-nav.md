# Tree Typeahead Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a keyboard-driven Miller-column sidebar that lets users navigate `MOCK_OBJECT` by typing — auto-drilling on unique matches, narrowing on ambiguous ones, with `1-9, 0` shortcuts for the first 10 visible items at any level.

**Architecture:** A pure reducer (`treeNav.ts`) holds the state machine logic and is unit-tested in isolation. A thin React hook (`useTreeNav.ts`) wraps it with `useReducer` and binds `@tanstack/react-hotkeys` to dispatch. UI is split into `Sidebar` (top-level categories) and `LevelPanel` (one per drill-down level). `App.tsx` wires it all together.

**Tech Stack:** React 19, TypeScript, Vite 7, Tailwind 4, shadcn/ui (base preset), `@tanstack/react-hotkeys`, vitest for unit tests.

**Spec:** `docs/superpowers/specs/2026-05-05-tree-typeahead-nav-design.md`

---

## File Structure

| File | Action | Responsibility |
|---|---|---|
| `package.json` | Modify | Add `@tanstack/react-hotkeys`, `vitest`, `jsdom`, `@types/node` already present |
| `vite.config.ts` | Modify | Add vitest test config |
| `src/lib/consts.ts` | Modify | Rename export to `MOCK_OBJECT`, restructure leaves to strings, mixed depth |
| `src/lib/treeNav.ts` | Create | Pure types, helpers (`entriesAt`, `filterByQuery`), and `reduce(state, input, tree)` |
| `src/lib/treeNav.test.ts` | Create | Unit tests for the pure reducer |
| `src/lib/useTreeNav.ts` | Create | React hook: `useReducer` + hotkey bindings, exposes `{ path, query, levels }` |
| `src/components/Sidebar.tsx` | Create | Pure component rendering top-level categories with active highlight |
| `src/components/LevelPanel.tsx` | Create | Pure component rendering one level: query header + indexed entries |
| `src/App.tsx` | Modify | Replace scaffold with `HotkeysProvider` + `Sidebar` + cascade of `LevelPanel`s + selected-leaf display |

---

## Task 1: Install dependencies and configure vitest

**Files:**
- Modify: `package.json`
- Modify: `vite.config.ts`

- [ ] **Step 1: Install runtime and test dependencies**

Run:
```
npm install @tanstack/react-hotkeys
npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom
```

- [ ] **Step 2: Add test script to package.json**

Edit `package.json` — add this entry to the `"scripts"` block (after `"typecheck"`):
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 3: Configure vitest in vite.config.ts**

Replace the contents of `vite.config.ts` with:
```ts
/// <reference types="vitest" />
import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
  },
})
```

- [ ] **Step 4: Verify install**

Run: `npm run test`
Expected: vitest runs, reports "No test files found" (or runs zero tests). Exit code 0.

- [ ] **Step 5: Commit**

```
git add package.json package-lock.json vite.config.ts
git commit -m "build: add vitest and @tanstack/react-hotkeys"
```

---

## Task 2: Restructure MOCK_OBJECT in consts.ts

**Files:**
- Modify: `src/lib/consts.ts`

- [ ] **Step 1: Replace contents of src/lib/consts.ts**

Overwrite `src/lib/consts.ts` with:
```ts
export type TreeNode = string | { [key: string]: TreeNode };

export const MOCK_OBJECT = {
  alphanumeric: {
    letters: { uppercase: "Uppercase A-Z", lowercase: "Lowercase a-z" },
    numbers: { topRow: "Number Row 1-0", numpad: "Numpad 0-9" },
  },
  modifiers: {
    primary: {
      shift: { left: "Shift Left", right: "Shift Right" },
      control: "Control",
      alt: "Alt / Option",
      meta: "Meta / Win / Cmd",
    },
    locks: { caps: "Caps Lock", num: "Num Lock", scroll: "Scroll Lock" },
  },
  navigation: {
    arrows: { vertical: "Vertical Arrows", horizontal: "Horizontal Arrows" },
    paging: { jump: "Page Up / Down", edges: "Home / End" },
  },
  function: {
    fRow: { lower: "F1 - F6", upper: "F7 - F12" },
    system: { controls: "System Controls", editing: "Editing Keys" },
  },
  symbols: {
    punctuation: { sentence: "Sentence Punctuation", quotes: "Quotes" },
    math: { arithmetic: "Arithmetic", brackets: "Brackets" },
  },
} satisfies Record<string, TreeNode>;
```

- [ ] **Step 2: Verify typecheck**

Run: `npm run typecheck`
Expected: PASS, no errors.

- [ ] **Step 3: Commit**

```
git add src/lib/consts.ts
git commit -m "refactor(consts): rename to MOCK_OBJECT with string leaves"
```

---

## Task 3: Pure reducer — write failing tests

The reducer is the heart of the feature. It is pure (no React, no DOM) so it can be tested directly.

**Files:**
- Create: `src/lib/treeNav.test.ts`

- [ ] **Step 1: Create test file with full test suite**

Create `src/lib/treeNav.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { reduce, initialState, entriesAt, filterByQuery, type NavState, type TreeNode } from "./treeNav";

const fixture: TreeNode = {
  alpha: { letters: { upper: "Upper", lower: "Lower" } },
  modifiers: {
    primary: {
      shift: { left: "Shift L", right: "Shift R" },
      control: "Control",
      alt: "Alt",
      meta: "Meta",
    },
    locks: { caps: "Caps", num: "Num", scroll: "Scroll" },
  },
  cats: "Cat Leaf",
  cars: "Car Leaf",
};

describe("entriesAt", () => {
  it("returns top-level entries for empty path", () => {
    const entries = entriesAt(fixture, []);
    expect(entries.map(([k]) => k)).toEqual(["alpha", "modifiers", "cats", "cars"]);
  });

  it("returns child entries at nested path", () => {
    const entries = entriesAt(fixture, ["modifiers", "primary"]);
    expect(entries.map(([k]) => k)).toEqual(["shift", "control", "alt", "meta"]);
  });

  it("returns empty array for path that lands on a leaf", () => {
    expect(entriesAt(fixture, ["cats"])).toEqual([]);
  });
});

describe("filterByQuery", () => {
  it("filters case-insensitively by startsWith", () => {
    const entries: [string, TreeNode][] = [["Alpha", "a"], ["beta", "b"], ["alfa", "c"]];
    const filtered = filterByQuery(entries, "al");
    expect(filtered.map(([k]) => k)).toEqual(["Alpha", "alfa"]);
  });

  it("returns all entries when query is empty", () => {
    const entries: [string, TreeNode][] = [["a", "1"], ["b", "2"]];
    expect(filterByQuery(entries, "")).toEqual(entries);
  });
});

describe("reduce — letter input", () => {
  it("auto-drills into branch on unique match", () => {
    const out = reduce(initialState, { type: "letter", char: "m" }, fixture);
    expect(out.state).toEqual({ path: ["modifiers"], query: "" });
    expect(out.selectedLeaf).toBeUndefined();
  });

  it("narrows query when multiple matches", () => {
    const out = reduce(initialState, { type: "letter", char: "c" }, fixture);
    expect(out.state).toEqual({ path: [], query: "c" });
  });

  it("narrows further on second char", () => {
    const after = reduce({ path: [], query: "c" }, { type: "letter", char: "a" }, fixture);
    expect(after.state).toEqual({ path: [], query: "ca" });
  });

  it("auto-drills when narrowing produces unique match", () => {
    const after = reduce({ path: [], query: "ca" }, { type: "letter", char: "t" }, fixture);
    expect(after.state).toEqual({ path: [], query: "" });
    expect(after.selectedLeaf).toEqual({ path: ["cats"], value: "Cat Leaf" });
  });

  it("ignores letter that produces zero matches", () => {
    const out = reduce({ path: [], query: "c" }, { type: "letter", char: "z" }, fixture);
    expect(out.state).toEqual({ path: [], query: "c" });
    expect(out.selectedLeaf).toBeUndefined();
  });

  it("fires selectedLeaf when unique match is a leaf", () => {
    const out = reduce({ path: ["modifiers", "primary"], query: "" }, { type: "letter", char: "c" }, fixture);
    expect(out.state).toEqual({ path: ["modifiers", "primary"], query: "" });
    expect(out.selectedLeaf).toEqual({ path: ["modifiers", "primary", "control"], value: "Control" });
  });

  it("treats letter case-insensitively", () => {
    const out = reduce(initialState, { type: "letter", char: "M" }, fixture);
    expect(out.state).toEqual({ path: ["modifiers"], query: "" });
  });
});

describe("reduce — digit input", () => {
  it("digit 1 picks first visible entry", () => {
    const out = reduce({ path: ["modifiers"], query: "" }, { type: "digit", n: 1 }, fixture);
    expect(out.state).toEqual({ path: ["modifiers", "primary"], query: "" });
  });

  it("digit 2 picks second visible entry", () => {
    const out = reduce({ path: ["modifiers"], query: "" }, { type: "digit", n: 2 }, fixture);
    expect(out.state).toEqual({ path: ["modifiers", "locks"], query: "" });
  });

  it("digit n=10 picks tenth visible entry (no-op if fewer)", () => {
    const out = reduce({ path: ["modifiers"], query: "" }, { type: "digit", n: 10 }, fixture);
    expect(out.state).toEqual({ path: ["modifiers"], query: "" });
  });

  it("digit picks within filtered (query-narrowed) entries", () => {
    const out = reduce({ path: [], query: "c" }, { type: "digit", n: 2 }, fixture);
    expect(out.state).toEqual({ path: [], query: "" });
    expect(out.selectedLeaf).toEqual({ path: ["cars"], value: "Car Leaf" });
  });
});

describe("reduce — escape and back", () => {
  it("escape resets to root", () => {
    const out = reduce({ path: ["modifiers", "primary"], query: "ab" }, { type: "escape" }, fixture);
    expect(out.state).toEqual(initialState);
  });

  it("back pops one path segment and clears query", () => {
    const out = reduce({ path: ["modifiers", "primary"], query: "" }, { type: "back" }, fixture);
    expect(out.state).toEqual({ path: ["modifiers"], query: "" });
  });

  it("back at root is a no-op", () => {
    const out = reduce(initialState, { type: "back" }, fixture);
    expect(out.state).toEqual(initialState);
  });
});
```

- [ ] **Step 2: Run tests to confirm they fail**

Run: `npm run test`
Expected: All tests fail with import errors / "reduce is not defined". Module `./treeNav` does not exist yet.

- [ ] **Step 3: Commit failing tests**

```
git add src/lib/treeNav.test.ts
git commit -m "test(treeNav): add reducer test suite (failing)"
```

---

## Task 4: Pure reducer — implement to make tests pass

**Files:**
- Create: `src/lib/treeNav.ts`

- [ ] **Step 1: Write the implementation**

Create `src/lib/treeNav.ts`:
```ts
import type { TreeNode } from "./consts";
export type { TreeNode };

export type NavState = {
  path: string[];
  query: string;
};

export type NavInput =
  | { type: "letter"; char: string }
  | { type: "digit"; n: number }
  | { type: "escape" }
  | { type: "back" };

export type NavOutput = {
  state: NavState;
  selectedLeaf?: { path: string[]; value: string };
};

export const initialState: NavState = { path: [], query: "" };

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
  state: NavState,
  entry: [string, TreeNode],
): NavOutput {
  const [key, value] = entry;
  if (isBranch(value)) {
    return { state: { path: [...state.path, key], query: "" } };
  }
  return {
    state: { ...state, query: "" },
    selectedLeaf: { path: [...state.path, key], value },
  };
}

export function reduce(state: NavState, input: NavInput, tree: TreeNode): NavOutput {
  switch (input.type) {
    case "escape":
      return { state: initialState };

    case "back":
      if (state.path.length === 0) return { state };
      return { state: { path: state.path.slice(0, -1), query: "" } };

    case "letter": {
      const nextQuery = state.query + input.char.toLowerCase();
      const visible = filterByQuery(entriesAt(tree, state.path), nextQuery);
      if (visible.length === 0) return { state };
      if (visible.length === 1) return selectEntry(state, visible[0]);
      return { state: { ...state, query: nextQuery } };
    }

    case "digit": {
      const visible = filterByQuery(entriesAt(tree, state.path), state.query);
      const idx = input.n - 1;
      if (idx < 0 || idx >= visible.length) return { state };
      return selectEntry(state, visible[idx]);
    }
  }
}
```

- [ ] **Step 2: Run tests to confirm they pass**

Run: `npm run test`
Expected: All tests in `treeNav.test.ts` PASS.

- [ ] **Step 3: Run typecheck**

Run: `npm run typecheck`
Expected: PASS.

- [ ] **Step 4: Commit**

```
git add src/lib/treeNav.ts
git commit -m "feat(treeNav): implement pure navigation reducer"
```

---

## Task 5: useTreeNav hook

The React hook owns mutable state with `useReducer`, exposes derived view data, and registers hotkeys.

**Files:**
- Create: `src/lib/useTreeNav.ts`

- [ ] **Step 1: Write the hook**

Create `src/lib/useTreeNav.ts`:
```ts
import { useCallback, useRef, useState } from "react";
import { useHotkey, useHotkeys } from "@tanstack/react-hotkeys";
import {
  reduce,
  initialState,
  entriesAt,
  filterByQuery,
  type NavInput,
  type TreeNode,
} from "./treeNav";

export type Level = {
  parentKey: string | undefined;
  entries: [string, TreeNode][];
  query: string;
  isActive: boolean;
};

export type UseTreeNavResult = {
  path: string[];
  query: string;
  levels: Level[];
};

export type OnSelect = (path: string[], value: string) => void;

export function useTreeNav(tree: TreeNode, onSelect: OnSelect): UseTreeNavResult {
  const [state, setState] = useState(initialState);

  // Refs keep latest values for the dispatch closure without retriggering hotkey re-binding.
  const stateRef = useRef(state);
  stateRef.current = state;
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const treeRef = useRef(tree);
  treeRef.current = tree;

  const dispatchInput = useCallback((input: NavInput) => {
    const out = reduce(stateRef.current, input, treeRef.current);
    if (out.selectedLeaf) {
      onSelectRef.current(out.selectedLeaf.path, out.selectedLeaf.value);
    }
    stateRef.current = out.state;
    setState(out.state);
  }, []);

  const letterBindings = "abcdefghijklmnopqrstuvwxyz".split("").map((c) => ({
    keys: c,
    handler: () => dispatchInput({ type: "letter", char: c }),
  }));
  const digitBindings = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => ({
    keys: String(n),
    handler: () => dispatchInput({ type: "digit", n: n === 0 ? 10 : n }),
  }));

  useHotkeys([...letterBindings, ...digitBindings]);
  useHotkey("Escape", () => dispatchInput({ type: "escape" }));
  useHotkey("ArrowLeft", () => dispatchInput({ type: "back" }));

  // Build levels: one per path step plus the active level
  const levels: Level[] = [];
  for (let i = 0; i <= state.path.length; i++) {
    const subPath = state.path.slice(0, i);
    const entries = entriesAt(tree, subPath);
    if (entries.length === 0) break; // leaf reached, no level to render
    const isActive = i === state.path.length;
    const visible = isActive ? filterByQuery(entries, state.query) : entries;
    levels.push({
      parentKey: i === 0 ? undefined : state.path[i - 1],
      entries: visible,
      query: isActive ? state.query : "",
      isActive,
    });
  }

  return { path: state.path, query: state.query, levels };
}
```

- [ ] **Step 2: Run typecheck**

Run: `npm run typecheck`
Expected: PASS.

> **Note:** The `useHotkeys` array form may differ slightly from `@tanstack/react-hotkeys`'s actual API. If the typecheck flags it, consult the package's `.d.ts` files in `node_modules/@tanstack/react-hotkeys/` and adjust the binding shape (e.g. property names like `keys` vs `key`, `handler` vs `onKeyDown`). The behavior — register one handler per key — is what matters.

- [ ] **Step 3: Commit**

```
git add src/lib/useTreeNav.ts
git commit -m "feat(useTreeNav): wrap reducer with React state and hotkey bindings"
```

---

## Task 6: Sidebar component

**Files:**
- Create: `src/components/Sidebar.tsx`

- [ ] **Step 1: Write the component**

Create `src/components/Sidebar.tsx`:
```tsx
import { cn } from "@/lib/utils";

type SidebarProps = {
  categories: string[];
  activeCategory: string | undefined;
};

export function Sidebar({ categories, activeCategory }: SidebarProps) {
  return (
    <aside className="flex w-48 flex-col gap-1 border-r border-border bg-muted/30 p-4">
      <h2 className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        Categories
      </h2>
      <ul className="flex flex-col gap-0.5">
        {categories.map((c) => (
          <li
            key={c}
            className={cn(
              "rounded px-2 py-1 text-sm",
              c === activeCategory
                ? "bg-primary text-primary-foreground font-semibold"
                : "text-foreground",
            )}
          >
            {c}
          </li>
        ))}
      </ul>
    </aside>
  );
}
```

- [ ] **Step 2: Run typecheck**

Run: `npm run typecheck`
Expected: PASS.

- [ ] **Step 3: Commit**

```
git add src/components/Sidebar.tsx
git commit -m "feat(Sidebar): pure category list with active highlight"
```

---

## Task 7: LevelPanel component

**Files:**
- Create: `src/components/LevelPanel.tsx`

- [ ] **Step 1: Write the component**

Create `src/components/LevelPanel.tsx`:
```tsx
import { cn } from "@/lib/utils";
import type { TreeNode } from "@/lib/consts";

type LevelPanelProps = {
  parentKey: string | undefined;
  entries: [string, TreeNode][];
  query: string;
  isActive: boolean;
};

export function LevelPanel({ parentKey, entries, query, isActive }: LevelPanelProps) {
  return (
    <div
      className={cn(
        "flex w-56 flex-col gap-1 border-r border-border p-4",
        isActive ? "bg-background" : "bg-muted/10",
      )}
    >
      <div className="mb-2 flex items-baseline justify-between">
        <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          {parentKey ?? "Root"}
        </h3>
        {isActive && query && (
          <span className="text-muted-foreground font-mono text-xs">
            "{query}"
          </span>
        )}
      </div>
      <ul className="flex flex-col gap-0.5">
        {entries.map(([key, value], i) => {
          const isLeaf = typeof value === "string";
          const indexLabel = i < 9 ? String(i + 1) : i === 9 ? "0" : null;
          return (
            <li
              key={key}
              className="flex items-center gap-2 rounded px-2 py-1 text-sm"
            >
              {indexLabel && (
                <kbd className="bg-muted text-muted-foreground inline-flex h-5 w-5 items-center justify-center rounded font-mono text-xs">
                  {indexLabel}
                </kbd>
              )}
              <span className="flex-1">{key}</span>
              {isLeaf ? (
                <span className="text-muted-foreground text-xs italic">leaf</span>
              ) : (
                <span className="text-muted-foreground">›</span>
              )}
            </li>
          );
        })}
        {entries.length === 0 && (
          <li className="text-muted-foreground px-2 py-1 text-xs italic">
            No matches
          </li>
        )}
      </ul>
    </div>
  );
}
```

- [ ] **Step 2: Run typecheck**

Run: `npm run typecheck`
Expected: PASS.

- [ ] **Step 3: Commit**

```
git add src/components/LevelPanel.tsx
git commit -m "feat(LevelPanel): render entries with index badges and query header"
```

---

## Task 8: Wire App.tsx

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Replace App.tsx contents**

Overwrite `src/App.tsx` with:
```tsx
import { useState } from "react";
import { HotkeysProvider } from "@tanstack/react-hotkeys";
import { Sidebar } from "@/components/Sidebar";
import { LevelPanel } from "@/components/LevelPanel";
import { MOCK_OBJECT } from "@/lib/consts";
import { useTreeNav } from "@/lib/useTreeNav";

const CATEGORIES = Object.keys(MOCK_OBJECT);

function NavLayout() {
  const [selected, setSelected] = useState<{ path: string[]; value: string } | null>(null);

  const { path, levels } = useTreeNav(MOCK_OBJECT, (path, value) => {
    setSelected({ path, value });
  });

  const activeCategory = path[0];

  return (
    <div className="flex min-h-svh">
      <Sidebar categories={CATEGORIES} activeCategory={activeCategory} />
      <div className="flex flex-1">
        <div className="flex">
          {levels.map((level, i) => (
            <LevelPanel
              key={i}
              parentKey={level.parentKey}
              entries={level.entries}
              query={level.query}
              isActive={level.isActive}
            />
          ))}
        </div>
        <main className="flex flex-1 flex-col gap-2 p-6">
          <h1 className="text-lg font-semibold">Tree typeahead nav</h1>
          <p className="text-muted-foreground text-sm">
            Type a letter to narrow. Single match auto-drills. <kbd>1-9</kbd>/<kbd>0</kbd> picks first 10 visible.
            <kbd>Esc</kbd> resets, <kbd>←</kbd> goes back one level.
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
```

- [ ] **Step 2: Run typecheck and tests**

Run: `npm run typecheck && npm run test`
Expected: PASS.

- [ ] **Step 3: Commit**

```
git add src/App.tsx
git commit -m "feat(App): wire Sidebar + LevelPanel with useTreeNav"
```

---

## Task 9: Manual browser verification

**Files:** none

- [ ] **Step 1: Start dev server**

Run: `npm run dev`
Open the printed URL.

- [ ] **Step 2: Verify each behavior**

In the browser:
- [ ] Sidebar shows all 5 categories (alphanumeric, modifiers, navigation, function, symbols).
- [ ] Press `m` → "modifiers" gets highlighted in sidebar; right panel slides in showing `primary`, `locks`.
- [ ] Press `p` → second panel appears with `shift`, `control`, `alt`, `meta`.
- [ ] Press `s` → third panel showing `left`, `right` (shift's children).
- [ ] Press `1` → "Selected" card shows `modifiers › primary › shift › left` / "Shift Left".
- [ ] Press `Esc` → all panels collapse, sidebar shows no active category.
- [ ] Press `c` from root → query indicator shows `"c"`, no auto-drill (cats and cars both match — wait, only top-level `alpha`, `modifiers`, `navigation`, `function`, `symbols` here, none start with c). Verify with a category that has multiple matches.
- [ ] Press `←` (ArrowLeft) from a deep path → goes up one level.
- [ ] Press `z` from root → ignored (no matches, query stays empty).

- [ ] **Step 3: Final commit if any tweaks were needed**

If you fixed any visual or behavior issues, commit them now:
```
git add -A
git commit -m "fix: polish from manual verification"
```

If nothing needed fixing, skip this step.

---

## Verification checklist

- [ ] `npm run test` — all unit tests pass
- [ ] `npm run typecheck` — no TS errors
- [ ] `npm run lint` — no ESLint errors
- [ ] Manual browser test — all behaviors in Task 9 pass
- [ ] Spec coverage:
  - [ ] MOCK_OBJECT renamed, mixed depth, string leaves ✔ (Task 2)
  - [ ] Sidebar always shows top-level categories ✔ (Tasks 6, 8)
  - [ ] Typeahead narrows / auto-drills ✔ (Tasks 3-5)
  - [ ] First 10 visible items selectable by 1-9, 0 ✔ (Tasks 3-5, rendered in 7)
  - [ ] Esc resets to root ✔ (Tasks 3-5)
  - [ ] ArrowLeft goes back one level ✔ (Tasks 3-5)
  - [ ] onSelect callback fires on leaf ✔ (Tasks 5, 8)
  - [ ] @tanstack/react-hotkeys used ✔ (Tasks 1, 5, 8)

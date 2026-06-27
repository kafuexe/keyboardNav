# Tree Typeahead Navigation — Design

Date: 2026-05-05

## Goal

A keyboard-driven sidebar that lets the user navigate a nested category tree by typing. Top-level categories are always visible. Typing narrows the visible items at the current level; when only one item matches, the user automatically drills into it. Numbers `1-9, 0` always pick the first 10 visible items. Reaching a string leaf fires a callback.

## Data shape

`src/lib/consts.ts` exports `MOCK_OBJECT` — a recursively-nested record where each leaf is a string label. Branch depth is mixed (some branches go 2 levels, others deeper). The 5 top-level keys are pinned categories.

```ts
export type TreeNode = string | { [key: string]: TreeNode };

export const MOCK_OBJECT = {
  alphanumeric: {
    letters: { uppercase: "Uppercase A–Z", lowercase: "Lowercase a–z" },
    numbers: { topRow: "Number Row 1–0", numpad: "Numpad 0–9" },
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
    arrows: { vertical: "Vertical Arrows ↑↓", horizontal: "Horizontal Arrows ←→" },
    paging: { jump: "Page Up / Down", edges: "Home / End" },
  },
  function: {
    fRow: { lower: "F1 – F6", upper: "F7 – F12" },
    system: { controls: "System Controls", editing: "Editing Keys" },
  },
  symbols: {
    punctuation: { sentence: "Sentence Punctuation", quotes: "Quotes" },
    math: { arithmetic: "Arithmetic", brackets: "Brackets" },
  },
} satisfies Record<string, TreeNode>;
```

## Layout

Miller-column cascade. Sidebar on the left is always visible with the 5 categories. Each level the user drills into adds a panel to the right of the previous one.

```
┌──────────────┬─────────────────┬─────────────────┬───────────────┐
│ Sidebar      │ Level 1         │ Level 2         │ Level 3 (leaf)│
│ alphanumeric │ query: "L"      │                 │               │
│ ▶ modifiers  │ 1. locks ◀hilit │                 │               │
│ navigation   │                 │                 │               │
│ function     │                 │                 │               │
│ symbols      │                 │                 │               │
└──────────────┴─────────────────┴─────────────────┴───────────────┘
```

- Sidebar bolds the active top-level category.
- Each panel shows entries that match the current query, prefixed with index badges `1, 2, ... 9, 0` on the first 10 visible items.
- The deepest panel is the active panel; it displays the current `query` at the top.
- Non-matching entries are **hidden** (not just dimmed).

## State machine — `useTreeNav(tree, { onSelect })`

State: `{ path: string[]; query: string }`. `path` is the list of keys traversed from the root; `query` is the current typeahead buffer (lowercased).

Helper: `currentEntries(path)` returns the immediate children at `path` as `[key, value][]`. `visibleEntries` is `currentEntries` filtered by `key.toLowerCase().startsWith(query)`.

| Input | Behavior |
|---|---|
| Letter `a-z` / `A-Z` | Compute next query = `query + char.toLowerCase()`. If next query has 0 matches → ignore (revert). If exactly 1 match → if branch: `path.push(key)`, `query = ""`; if leaf: fire `onSelect([...path, key], value)`, leave state unchanged. If multiple → set `query = next`. |
| Digit `1-9` | Pick `visibleEntries[N-1]`. Same branch/leaf rule. |
| Digit `0` | Pick `visibleEntries[9]` (10th). |
| `Escape` | `path = []; query = ""`. |
| `ArrowLeft` | If `path.length > 0`: pop last, `query = ""`. Otherwise no-op. |
| Anything else | Ignored. |

After `onSelect` fires, state is unchanged so the user can pick a sibling. The host can choose to reset state if it wants different UX.

## Components

- `src/lib/useTreeNav.ts` — exports `useTreeNav(tree, { onSelect })` returning `{ path, query, currentEntries, visibleEntries, levels }`. `levels` is an array of `{ key, entries, query }` describing each panel to render (one per path step plus the active level).
- `src/components/Sidebar.tsx` — pure component. Props: `categories: string[]`, `activePath: string[]`. Bolds first segment of `activePath`.
- `src/components/LevelPanel.tsx` — pure component. Props: `entries: [key, value][]`, `query?: string`, `isActive: boolean`. Renders index badges on first 10 entries.
- `src/App.tsx` — hosts `HotkeysProvider`, calls `useTreeNav(MOCK_OBJECT, { onSelect: ... })`, renders Sidebar + cascade of LevelPanels, and a main content area showing the most recently selected leaf path.

## Hotkey wiring

Use `@tanstack/react-hotkeys`:

- `useHotkeys` for the alphabet (a–z) and digits (0–9), each calling into the `useTreeNav` reducer.
- `useHotkey('Escape', reset)`.
- `useHotkey('ArrowLeft', back)`.
- `HotkeysProvider` wraps `App`.
- Library auto-disables when an input is focused — fine for v1 since there are no inputs.

## Edge cases

- Tree is empty at current path (shouldn't happen with this fixture but type allows it): treat as leaf-with-no-value, ignore typing.
- Two siblings whose names differ only by case: query is case-insensitive, treat as collision (multi-match).
- User presses a digit that has no corresponding visible item (e.g. `5` when only 3 are visible): ignore.
- Repeated identical letter (e.g. typing `mm` when no key starts with `mm`): the second `m` reverts per the "0 matches → ignore" rule.
- Window blur / re-focus: state persists; library handles cleanup of held-key tracking.

## Testing

Unit-test the pure reducer (`reduce(state, input, tree)`) with a fixture tree:

1. Empty query, type `m` → narrows to single category → auto-drills (`path=['modifiers'], query=''`).
2. At `['modifiers']`, type `p` → drills to `primary`.
3. At `['modifiers','primary']`, type `s` → narrows to `shift` (single match) → drills.
4. At `['modifiers','primary','shift']`, press `1` → fires `onSelect(['modifiers','primary','shift','left'], 'Shift Left')`.
5. Type `z` at root → 0 matches → state unchanged.
6. From any depth, press `Escape` → root.
7. From depth 2, press `ArrowLeft` → depth 1.
8. Multi-letter narrowing: tree where two siblings start with `c` — typing `c` keeps both visible, query=`c`; typing `o` narrows to one → drills.

No browser tests for v1; visual verification by running `npm run dev`.

## Out of scope

- Mouse interaction beyond the sidebar (no click-to-drill in panels for v1)
- Persistence of last selection across page reloads
- Customization API for hotkey rebinding
- Animations between panels

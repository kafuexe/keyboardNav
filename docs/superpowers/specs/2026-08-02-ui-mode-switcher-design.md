# UI Mode Switcher — Design

Date: 2026-08-02

## Goal

Add a top bar that lets the user switch between three UI implementations of the existing tree-typeahead navigator, without changing the underlying navigation logic. Switching modes always starts that mode fresh (no state carried over).

- **Mode 1 — Columns:** today's implementation, unchanged.
- **Mode 2 — Tabs:** same Miller-column drill-down on the left; picked leaves accumulate as closable tabs in a new right-side results bar instead of overwriting a single "Selected" block.
- **Mode 3 — Breadcrumb:** same right-side tabs bar as Mode 2; the left side collapses to a single panel (no stacked columns) with a clickable breadcrumb trail on top.

## Core logic changes

The state machine (`src/lib/treeNav.ts` reducer, `src/lib/useTreeNav.ts` hook) is presentation-agnostic already — it returns `levels` plus a `pick` function. It needs two small, additive changes; nothing existing is modified.

### `treeNav.ts` — new `jumpTo` input

```ts
| { type: "jumpTo"; pathIndex: number }
```

Reducer case (mirrors `back`'s formula, generalized to arbitrary depth):

```ts
case "jumpTo":
  return { state: { path: state.path.slice(0, input.pathIndex), query: "", cursor: null } };
```

`pathIndex` is clamped by `slice` semantics — `jumpTo(0)` goes to root, `jumpTo(state.path.length)` is a no-op. Used by Mode 3's breadcrumb clicks. All existing cases and tests are untouched.

### `useTreeNav.ts` — optional `autoSelectFirstCursor`

```ts
useTreeNav(tree, onSelect, { autoSelectFirstCursor?: boolean })
```

When `true`:

- Any active level with `cursorIndex === null` and non-empty visible entries reports `cursorIndex: 0` for rendering (so the first row shows the cursor highlight without an arrow key press).
- Dispatching `open` (Enter / →) with `state.cursor === null` first substitutes `cursor: 0` (if visible entries exist) before calling `reduce`, so Enter picks the first item immediately.

Mode 1 does not pass this option, so its behavior is identical to today. Modes 2 and 3 pass `true`.

Also exposes a `jumpTo(pathIndex: number)` function (thin wrapper dispatching the new input) alongside the existing `pick`.

## Layout per mode

### Mode 1 — Columns (unchanged)

`Sidebar` (root categories, always visible) + stacked `LevelPanel` columns, one per drilled level + main content area with instructions and the inline "Selected" block. This is the current `App.tsx` body, extracted verbatim into `NavColumns.tsx` and reused by Mode 1.

### Mode 2 — Tabs

Left: identical `Sidebar` + stacked `LevelPanel` columns as Mode 1 (reusing `NavColumns.tsx`'s tree-rendering, minus the inline "Selected" block/instructions copy). `useTreeNav` is called with `autoSelectFirstCursor: true`.

Right: `ResultsTabs` bar. Each time `onSelect` fires (a leaf is picked), a new tab `{ id, path, value }` is appended and becomes the active tab. Tab strip shows short labels (last path segment); each tab has a close (×) button. Active tab's content pane shows the full breadcrumb path and the leaf value. Closing the active tab activates the nearest remaining tab (previous, or next if none before it); closing the last tab leaves the pane empty with a placeholder ("No result yet").

### Mode 3 — Breadcrumb

Left: `BreadcrumbPanel` — single panel, not stacked. Header row is a clickable breadcrumb trail: `Categories › alphanumeric › letters` where "Categories" always jumps to root (`jumpTo(0)`) and each subsequent segment `i` jumps to `jumpTo(i + 1)`. The last segment (current level) is rendered as plain text, not a link. Below the trail: the entry list for the *current* level only (same row styling/behavior as `Sidebar`/`LevelPanel` — index badges, cursor highlight, click-to-pick), reusing `useTreeNav`'s single active level. `autoSelectFirstCursor: true`.

Right: same `ResultsTabs` as Mode 2 (shared component, independent state instance).

## Components

- `src/components/TopBar.tsx` — segmented control with three buttons ("Columns" / "Tabs" / "Breadcrumb"). Controlled by `mode` state owned in `App.tsx`.
- `src/components/NavColumns.tsx` — Mode 1's body, moved from `App.tsx` as-is. Also used for Mode 2's left side (same props/behavior, minus the instructions/"Selected" block which move to `ResultsTabs`).
- `src/components/ResultsTabs.tsx` — controlled/pure component, no internal state. Props: `results: { id: string; path: string[]; value: string }[]`, `activeId: string | null`, `onSelectTab: (id: string) => void`, `onCloseTab: (id: string) => void`. The owning layout (`NavTabs`/`NavBreadcrumb`) holds `results`/`activeId` in `useState`, appends a new entry (and sets it active) from the `onSelect` callback it passes into `useTreeNav`, and derives the next active tab on close (nearest previous, else next, else `null`).
- `src/components/BreadcrumbPanel.tsx` — Mode 3's single dynamic left panel.
- `src/components/NavTabs.tsx` — Mode 2 top-level layout: left `NavColumns`-style tree, right `ResultsTabs`.
- `src/components/NavBreadcrumb.tsx` — Mode 3 top-level layout: left `BreadcrumbPanel`, right `ResultsTabs`.
- `src/App.tsx` — becomes a thin shell: renders `TopBar` + conditionally renders `NavColumns` (Mode 1) / `NavTabs` (Mode 2) / `NavBreadcrumb` (Mode 3) based on `mode` state, each mounted only when active so switching modes always starts fresh.

## Styling

Reuse existing Tailwind conventions from `Sidebar.tsx`/`LevelPanel.tsx`: `border-border`, `bg-muted/30`, `bg-primary`/`text-primary-foreground` for chosen/active rows, `kbd` badges for index hints, `text-muted-foreground` for secondary text. `TopBar` sits in a slim `border-b` strip above everything, buttons styled as a segmented control (active mode gets `bg-primary text-primary-foreground`, inactive get `hover:bg-accent`).

## Testing

New `treeNav.test.ts` cases for `jumpTo`, alongside the existing `back`/`escape` describe blocks:

1. `jumpTo(0)` from a nested path returns root state (`path: []`).
2. `jumpTo(n)` where `n === path.length` is a no-op (path unchanged).
3. `jumpTo(n)` mid-path truncates to that depth and clears `query`/`cursor`.

No new tests for `useTreeNav.ts`'s `autoSelectFirstCursor` (no existing hook-level test suite in the project); verified manually via `npm run dev` across all three modes. No changes to existing `treeNav.test.ts` cases.

## Out of scope

- Persisting mode choice or results across page reloads.
- Animations/transitions between panels or tabs.
- Reordering or renaming result tabs.
- Sharing navigation state between modes when switching via the top bar (explicitly: each mode starts fresh).

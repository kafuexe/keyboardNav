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

const s = (overrides: Partial<NavState> = {}): NavState => ({
  ...initialState,
  ...overrides,
});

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
    expect(out.state).toEqual(s({ path: ["modifiers"] }));
    expect(out.selectedLeaf).toBeUndefined();
  });

  it("narrows query when multiple matches", () => {
    const out = reduce(initialState, { type: "letter", char: "c" }, fixture);
    expect(out.state).toEqual(s({ query: "c" }));
  });

  it("narrows further on second char", () => {
    const after = reduce(s({ query: "c" }), { type: "letter", char: "a" }, fixture);
    expect(after.state).toEqual(s({ query: "ca" }));
  });

  it("auto-drills when narrowing produces unique match", () => {
    const after = reduce(s({ query: "ca" }), { type: "letter", char: "t" }, fixture);
    expect(after.state).toEqual(s());
    expect(after.selectedLeaf).toEqual({ path: ["cats"], value: "Cat Leaf" });
  });

  it("ignores letter that produces zero matches", () => {
    const out = reduce(s({ query: "c" }), { type: "letter", char: "z" }, fixture);
    expect(out.state).toEqual(s({ query: "c" }));
    expect(out.selectedLeaf).toBeUndefined();
  });

  it("fires selectedLeaf and resets to initial state when unique match is a leaf", () => {
    const out = reduce(s({ path: ["modifiers", "primary"] }), { type: "letter", char: "c" }, fixture);
    expect(out.state).toEqual(initialState);
    expect(out.selectedLeaf).toEqual({ path: ["modifiers", "primary", "control"], value: "Control" });
  });

  it("treats letter case-insensitively", () => {
    const out = reduce(initialState, { type: "letter", char: "M" }, fixture);
    expect(out.state).toEqual(s({ path: ["modifiers"] }));
  });

  it("resets cursor when query narrows", () => {
    const out = reduce(s({ query: "", cursor: 2 }), { type: "letter", char: "c" }, fixture);
    expect(out.state).toEqual(s({ query: "c", cursor: null }));
  });
});

describe("reduce — digit input", () => {
  it("digit 1 picks first visible entry", () => {
    const out = reduce(s({ path: ["modifiers"] }), { type: "digit", n: 1 }, fixture);
    expect(out.state).toEqual(s({ path: ["modifiers", "primary"] }));
  });

  it("digit 2 picks second visible entry", () => {
    const out = reduce(s({ path: ["modifiers"] }), { type: "digit", n: 2 }, fixture);
    expect(out.state).toEqual(s({ path: ["modifiers", "locks"] }));
  });

  it("digit n=10 picks tenth visible entry (no-op if fewer)", () => {
    const out = reduce(s({ path: ["modifiers"] }), { type: "digit", n: 10 }, fixture);
    expect(out.state).toEqual(s({ path: ["modifiers"] }));
  });

  it("digit picks within filtered (query-narrowed) entries", () => {
    const out = reduce(s({ query: "c" }), { type: "digit", n: 2 }, fixture);
    expect(out.state).toEqual(s());
    expect(out.selectedLeaf).toEqual({ path: ["cars"], value: "Car Leaf" });
  });
});

describe("reduce — escape and back", () => {
  it("escape resets to root", () => {
    const out = reduce(s({ path: ["modifiers", "primary"], query: "ab", cursor: 1 }), { type: "escape" }, fixture);
    expect(out.state).toEqual(initialState);
  });

  it("back pops one path segment and clears query and cursor", () => {
    const out = reduce(s({ path: ["modifiers", "primary"], cursor: 2 }), { type: "back" }, fixture);
    expect(out.state).toEqual(s({ path: ["modifiers"] }));
  });

  it("back at root is a no-op", () => {
    const out = reduce(initialState, { type: "back" }, fixture);
    expect(out.state).toEqual(initialState);
  });
});

describe("reduce — backspace", () => {
  it("removes last query char when query is non-empty", () => {
    const out = reduce(s({ query: "ab" }), { type: "backspace" }, fixture);
    expect(out.state).toEqual(s({ query: "a" }));
  });

  it("clears query down to empty without popping path", () => {
    const out = reduce(s({ path: ["modifiers"], query: "p" }), { type: "backspace" }, fixture);
    expect(out.state).toEqual(s({ path: ["modifiers"], query: "" }));
  });

  it("resets cursor when removing a query char", () => {
    const out = reduce(s({ query: "ab", cursor: 2 }), { type: "backspace" }, fixture);
    expect(out.state).toEqual(s({ query: "a", cursor: null }));
  });

  it("acts like back when query is empty and path is non-empty", () => {
    const out = reduce(s({ path: ["modifiers", "primary"], cursor: 1 }), { type: "backspace" }, fixture);
    expect(out.state).toEqual(s({ path: ["modifiers"] }));
  });

  it("is a no-op at root with empty query", () => {
    const out = reduce(initialState, { type: "backspace" }, fixture);
    expect(out.state).toEqual(initialState);
  });
});

describe("reduce — cursor movement", () => {
  it("cursorDown from null sets cursor to 0", () => {
    const out = reduce(initialState, { type: "cursorDown" }, fixture);
    expect(out.state).toEqual(s({ cursor: 0 }));
  });

  it("cursorDown advances", () => {
    const out = reduce(s({ cursor: 0 }), { type: "cursorDown" }, fixture);
    expect(out.state).toEqual(s({ cursor: 1 }));
  });

  it("cursorDown wraps at end", () => {
    // root has 4 entries
    const out = reduce(s({ cursor: 3 }), { type: "cursorDown" }, fixture);
    expect(out.state).toEqual(s({ cursor: 0 }));
  });

  it("cursorUp from null sets cursor to last index", () => {
    const out = reduce(initialState, { type: "cursorUp" }, fixture);
    expect(out.state).toEqual(s({ cursor: 3 }));
  });

  it("cursorUp wraps at start", () => {
    const out = reduce(s({ cursor: 0 }), { type: "cursorUp" }, fixture);
    expect(out.state).toEqual(s({ cursor: 3 }));
  });

  it("cursorDown is a no-op when no visible entries", () => {
    const out = reduce(s({ query: "zzz" }), { type: "cursorDown" }, fixture);
    expect(out.state).toEqual(s({ query: "zzz" }));
  });

  it("cursor moves within filtered entries", () => {
    // query "c" matches cats, cars
    const out = reduce(s({ query: "c" }), { type: "cursorDown" }, fixture);
    expect(out.state).toEqual(s({ query: "c", cursor: 0 }));
  });
});

describe("reduce — open input", () => {
  it("open with no cursor is a no-op", () => {
    const out = reduce(initialState, { type: "open" }, fixture);
    expect(out.state).toEqual(initialState);
    expect(out.selectedLeaf).toBeUndefined();
  });

  it("open drills into branch at cursor", () => {
    const out = reduce(s({ cursor: 1 }), { type: "open" }, fixture);
    expect(out.state).toEqual(s({ path: ["modifiers"] }));
  });

  it("open selects leaf at cursor", () => {
    const out = reduce(s({ cursor: 2 }), { type: "open" }, fixture);
    expect(out.state).toEqual(s());
    expect(out.selectedLeaf).toEqual({ path: ["cats"], value: "Cat Leaf" });
  });

  it("open works within filtered entries", () => {
    const out = reduce(s({ query: "c", cursor: 1 }), { type: "open" }, fixture);
    expect(out.state).toEqual(s());
    expect(out.selectedLeaf).toEqual({ path: ["cars"], value: "Car Leaf" });
  });
});

describe("reduce — pick input", () => {
  it("picks entry at active level by key", () => {
    const out = reduce(initialState, { type: "pick", pathIndex: 0, key: "modifiers" }, fixture);
    expect(out.state).toEqual(s({ path: ["modifiers"] }));
  });

  it("picks leaf at active level by key and resets to initial state", () => {
    const out = reduce(s({ path: ["modifiers", "primary"] }), { type: "pick", pathIndex: 2, key: "control" }, fixture);
    expect(out.state).toEqual(initialState);
    expect(out.selectedLeaf).toEqual({ path: ["modifiers", "primary", "control"], value: "Control" });
  });

  it("pick at inactive level replaces path beyond that index", () => {
    // path is [modifiers, primary]; pick at level 1 with key "locks" → [modifiers, locks]
    const out = reduce(
      s({ path: ["modifiers", "primary"] }),
      { type: "pick", pathIndex: 1, key: "locks" },
      fixture,
    );
    expect(out.state).toEqual(s({ path: ["modifiers", "locks"] }));
  });

  it("pick with non-existent key is a no-op", () => {
    const out = reduce(initialState, { type: "pick", pathIndex: 0, key: "nope" }, fixture);
    expect(out.state).toEqual(initialState);
  });
});

describe("reduce — jumpTo", () => {
  it("jumpTo(0) from a nested path returns root state", () => {
    const out = reduce(
      s({ path: ["modifiers", "primary"], cursor: 1 }),
      { type: "jumpTo", pathIndex: 0 },
      fixture,
    );
    expect(out.state).toEqual(initialState);
  });

  it("jumpTo(path.length) keeps the path but clears query and cursor", () => {
    const out = reduce(
      s({ path: ["modifiers", "primary"], query: "x", cursor: 2 }),
      { type: "jumpTo", pathIndex: 2 },
      fixture,
    );
    expect(out.state).toEqual(s({ path: ["modifiers", "primary"] }));
  });

  it("jumpTo mid-path truncates to that depth and clears query/cursor", () => {
    const out = reduce(
      s({ path: ["modifiers", "primary"], query: "sh", cursor: 3 }),
      { type: "jumpTo", pathIndex: 1 },
      fixture,
    );
    expect(out.state).toEqual(s({ path: ["modifiers"] }));
  });
});

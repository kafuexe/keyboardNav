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

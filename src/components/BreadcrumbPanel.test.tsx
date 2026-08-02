import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BreadcrumbPanel } from "./BreadcrumbPanel";
import type { Level } from "@/lib/useTreeNav";

const activeLevel: Level = {
  pathIndex: 1,
  parentKey: "alphanumeric",
  entries: [
    ["letters", { uppercase: "Uppercase A-Z", lowercase: "Lowercase a-z" }],
    ["numbers", { topRow: "Number Row 1-0", numpad: "Numpad 0-9" }],
  ],
  query: "",
  isActive: true,
  chosenKey: undefined,
  cursorIndex: 0,
};

describe("BreadcrumbPanel", () => {
  it("renders the root label and each path segment as breadcrumb text", () => {
    render(
      <BreadcrumbPanel
        path={["alphanumeric"]}
        activeLevel={activeLevel}
        onJumpTo={vi.fn()}
        onPick={vi.fn()}
      />,
    );
    expect(screen.getByText("Categories")).toBeInTheDocument();
    expect(screen.getByText("alphanumeric")).toBeInTheDocument();
  });

  it("renders every breadcrumb segment except the last as a clickable button", () => {
    render(
      <BreadcrumbPanel
        path={["alphanumeric"]}
        activeLevel={activeLevel}
        onJumpTo={vi.fn()}
        onPick={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: "Categories" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "alphanumeric" })).not.toBeInTheDocument();
  });

  it("clicking the root breadcrumb calls onJumpTo(0)", () => {
    const onJumpTo = vi.fn();
    render(
      <BreadcrumbPanel
        path={["alphanumeric"]}
        activeLevel={activeLevel}
        onJumpTo={onJumpTo}
        onPick={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Categories" }));

    expect(onJumpTo).toHaveBeenCalledWith(0);
  });

  it("clicking a mid-path breadcrumb segment calls onJumpTo with its index", () => {
    const onJumpTo = vi.fn();
    render(
      <BreadcrumbPanel
        path={["modifiers", "primary"]}
        activeLevel={activeLevel}
        onJumpTo={onJumpTo}
        onPick={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "modifiers" }));

    expect(onJumpTo).toHaveBeenCalledWith(1);
  });

  it("renders an entry row per level entry with index badges and leaf/branch indicators", () => {
    render(
      <BreadcrumbPanel
        path={["alphanumeric"]}
        activeLevel={activeLevel}
        onJumpTo={vi.fn()}
        onPick={vi.fn()}
      />,
    );
    expect(screen.getByText("letters")).toBeInTheDocument();
    expect(screen.getByText("numbers")).toBeInTheDocument();
    expect(screen.getAllByText("›")).toHaveLength(3); // 1 breadcrumb separator + 2 branch rows
  });

  it("clicking an entry row calls onPick with its key", () => {
    const onPick = vi.fn();
    render(
      <BreadcrumbPanel
        path={["alphanumeric"]}
        activeLevel={activeLevel}
        onJumpTo={vi.fn()}
        onPick={onPick}
      />,
    );

    fireEvent.click(screen.getByText("letters"));

    expect(onPick).toHaveBeenCalledWith("letters");
  });

  it("shows the in-progress query when present", () => {
    render(
      <BreadcrumbPanel
        path={["alphanumeric"]}
        activeLevel={{ ...activeLevel, query: "le" }}
        onJumpTo={vi.fn()}
        onPick={vi.fn()}
      />,
    );
    expect(screen.getByText('"le"')).toBeInTheDocument();
  });

  it("shows a no-matches message when entries is empty", () => {
    render(
      <BreadcrumbPanel
        path={["alphanumeric"]}
        activeLevel={{ ...activeLevel, entries: [] }}
        onJumpTo={vi.fn()}
        onPick={vi.fn()}
      />,
    );
    expect(screen.getByText("No matches")).toBeInTheDocument();
  });
});

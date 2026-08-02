import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ResultsTabs } from "./ResultsTabs";
import type { ResultTab } from "@/lib/useResultTabs";

const results: ResultTab[] = [
  { id: "1", path: ["alphanumeric", "letters", "uppercase"], value: "Uppercase A-Z" },
  { id: "2", path: ["modifiers", "primary", "control"], value: "Control" },
];

describe("ResultsTabs", () => {
  it("shows a placeholder when there are no results", () => {
    render(
      <ResultsTabs results={[]} activeId={null} onSelectTab={vi.fn()} onCloseTab={vi.fn()} />,
    );
    expect(screen.getByText("No results yet")).toBeInTheDocument();
    expect(screen.getByText("No result selected")).toBeInTheDocument();
  });

  it("renders a tab per result and shows the active tab's content", () => {
    render(
      <ResultsTabs
        results={results}
        activeId="2"
        onSelectTab={vi.fn()}
        onCloseTab={vi.fn()}
      />,
    );
    expect(screen.getByText("uppercase")).toBeInTheDocument();
    expect(screen.getByText("control")).toBeInTheDocument();
    expect(screen.getByText("modifiers › primary › control")).toBeInTheDocument();
    expect(screen.getByText("Control")).toBeInTheDocument();
  });

  it("clicking a tab label calls onSelectTab with its id", () => {
    const onSelectTab = vi.fn();
    render(
      <ResultsTabs
        results={results}
        activeId="2"
        onSelectTab={onSelectTab}
        onCloseTab={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByText("uppercase"));

    expect(onSelectTab).toHaveBeenCalledWith("1");
  });

  it("clicking a tab's close button calls onCloseTab with its id", () => {
    const onCloseTab = vi.fn();
    render(
      <ResultsTabs
        results={results}
        activeId="2"
        onSelectTab={vi.fn()}
        onCloseTab={onCloseTab}
      />,
    );

    fireEvent.click(screen.getByLabelText("Close control"));

    expect(onCloseTab).toHaveBeenCalledWith("2");
  });

  it("middle-clicking a tab calls onCloseTab with its id", () => {
    const onCloseTab = vi.fn();
    render(
      <ResultsTabs
        results={results}
        activeId="2"
        onSelectTab={vi.fn()}
        onCloseTab={onCloseTab}
      />,
    );

    fireEvent(
      screen.getByText("uppercase"),
      new MouseEvent("auxclick", { button: 1, bubbles: true, cancelable: true }),
    );

    expect(onCloseTab).toHaveBeenCalledWith("1");
  });

  it("right-clicking (auxclick with a non-middle button) does not close the tab", () => {
    const onCloseTab = vi.fn();
    render(
      <ResultsTabs
        results={results}
        activeId="2"
        onSelectTab={vi.fn()}
        onCloseTab={onCloseTab}
      />,
    );

    fireEvent(
      screen.getByText("uppercase"),
      new MouseEvent("auxclick", { button: 2, bubbles: true, cancelable: true }),
    );

    expect(onCloseTab).not.toHaveBeenCalled();
  });
});

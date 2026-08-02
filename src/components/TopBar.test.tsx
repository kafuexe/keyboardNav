import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TopBar } from "./TopBar";

describe("TopBar", () => {
  it("renders a button for each mode and marks the active one pressed", () => {
    render(<TopBar mode="tabs" onModeChange={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Columns" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.getByRole("button", { name: "Tabs" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Breadcrumb" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("clicking a mode button calls onModeChange with that mode", () => {
    const onModeChange = vi.fn();
    render(<TopBar mode="columns" onModeChange={onModeChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Breadcrumb" }));

    expect(onModeChange).toHaveBeenCalledWith("breadcrumb");
  });
});

import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useResultTabs } from "./useResultTabs";

describe("useResultTabs", () => {
  it("starts empty with no active tab", () => {
    const { result } = renderHook(() => useResultTabs());
    expect(result.current.results).toEqual([]);
    expect(result.current.activeId).toBeNull();
  });

  it("addResult appends a tab and makes it active", () => {
    const { result } = renderHook(() => useResultTabs());

    act(() => result.current.addResult(["cats"], "Cat Leaf"));

    expect(result.current.results).toHaveLength(1);
    expect(result.current.results[0]).toMatchObject({ path: ["cats"], value: "Cat Leaf" });
    expect(result.current.activeId).toBe(result.current.results[0].id);
  });

  it("each new addResult becomes the active tab", () => {
    const { result } = renderHook(() => useResultTabs());

    act(() => result.current.addResult(["cats"], "Cat Leaf"));
    const firstId = result.current.results[0].id;
    act(() => result.current.addResult(["cars"], "Car Leaf"));

    expect(result.current.results).toHaveLength(2);
    expect(result.current.activeId).toBe(result.current.results[1].id);
    expect(result.current.activeId).not.toBe(firstId);
  });

  it("selectTab switches the active tab", () => {
    const { result } = renderHook(() => useResultTabs());
    act(() => result.current.addResult(["cats"], "Cat Leaf"));
    act(() => result.current.addResult(["cars"], "Car Leaf"));
    const firstId = result.current.results[0].id;

    act(() => result.current.selectTab(firstId));

    expect(result.current.activeId).toBe(firstId);
  });

  it("closeTab on a non-active tab removes it without changing activeId", () => {
    const { result } = renderHook(() => useResultTabs());
    act(() => result.current.addResult(["cats"], "Cat Leaf"));
    const firstId = result.current.results[0].id;
    act(() => result.current.addResult(["cars"], "Car Leaf"));
    const secondId = result.current.results[1].id;

    act(() => result.current.closeTab(firstId));

    expect(result.current.results.map((r) => r.id)).toEqual([secondId]);
    expect(result.current.activeId).toBe(secondId);
  });

  it("closing the active tab activates the previous tab", () => {
    const { result } = renderHook(() => useResultTabs());
    act(() => result.current.addResult(["cats"], "Cat Leaf"));
    const firstId = result.current.results[0].id;
    act(() => result.current.addResult(["cars"], "Car Leaf"));
    const secondId = result.current.results[1].id;

    act(() => result.current.closeTab(secondId));

    expect(result.current.results.map((r) => r.id)).toEqual([firstId]);
    expect(result.current.activeId).toBe(firstId);
  });

  it("closing the active first tab activates the next tab", () => {
    const { result } = renderHook(() => useResultTabs());
    act(() => result.current.addResult(["cats"], "Cat Leaf"));
    const firstId = result.current.results[0].id;
    act(() => result.current.addResult(["cars"], "Car Leaf"));
    const secondId = result.current.results[1].id;
    act(() => result.current.selectTab(firstId));

    act(() => result.current.closeTab(firstId));

    expect(result.current.results.map((r) => r.id)).toEqual([secondId]);
    expect(result.current.activeId).toBe(secondId);
  });

  it("closing the only tab leaves the list empty with no active tab", () => {
    const { result } = renderHook(() => useResultTabs());
    act(() => result.current.addResult(["cats"], "Cat Leaf"));
    const onlyId = result.current.results[0].id;

    act(() => result.current.closeTab(onlyId));

    expect(result.current.results).toEqual([]);
    expect(result.current.activeId).toBeNull();
  });

  it("closeTab with an unknown id is a no-op", () => {
    const { result } = renderHook(() => useResultTabs());
    act(() => result.current.addResult(["cats"], "Cat Leaf"));

    act(() => result.current.closeTab("nonexistent"));

    expect(result.current.results).toHaveLength(1);
  });
});

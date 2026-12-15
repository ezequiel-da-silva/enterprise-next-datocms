import { describe, expect, it, vi } from "vitest";
import { resolveModalReturnFocus } from "./use-modal-dialog";

function stubEl(id: string): HTMLElement {
  return {
    id,
    focus: vi.fn(),
  } as unknown as HTMLElement;
}

describe("resolveModalReturnFocus", () => {
  it("prefers returnFocusRef when still mounted", () => {
    const trigger = stubEl("trigger");
    const previous = stubEl("previous");
    const mounted = new Set<Element>([trigger, previous]);
    const result = resolveModalReturnFocus(trigger, previous, (el) => mounted.has(el));
    expect(result).toBe(trigger);
  });

  it("falls back to previouslyFocused when return ref is missing or unmounted", () => {
    const previous = stubEl("previous");
    const orphan = stubEl("orphan");
    const mounted = new Set<Element>([previous]);
    expect(resolveModalReturnFocus(null, previous, (el) => mounted.has(el))).toBe(previous);
    expect(resolveModalReturnFocus(orphan, previous, (el) => mounted.has(el))).toBe(previous);
  });

  it("returns null when neither target is mounted", () => {
    const trigger = stubEl("trigger");
    const previous = stubEl("previous");
    expect(resolveModalReturnFocus(trigger, previous, () => false)).toBeNull();
  });
});

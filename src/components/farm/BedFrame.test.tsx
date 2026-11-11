import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BedFrame } from "./BedFrame";

describe("structural frame rendering", () => {
  it("renders four posts, four lining walls and four mitred caps across both layers", () => {
    const { container } = render(
      <svg>
        <BedFrame layer="rear" />
        <BedFrame layer="front" />
      </svg>,
    );
    expect(container.querySelectorAll("[data-post]")).toHaveLength(4);
    expect(container.querySelectorAll("[data-inner-wall]")).toHaveLength(4);
    expect(container.querySelectorAll("[data-rim]")).toHaveLength(4);
  });

  it("renders three continuous exterior planks on each visible wall", () => {
    const { container } = render(
      <svg>
        <BedFrame layer="front" />
      </svg>,
    );
    expect(container.querySelectorAll('[data-plank^="front-"]')).toHaveLength(3);
    expect(container.querySelectorAll('[data-plank^="side-"]')).toHaveLength(3);
  });

  it("paints front interior lining before the exterior boards so timber stays visible", () => {
    const { container } = render(
      <svg>
        <BedFrame layer="front" />
      </svg>,
    );
    const frame = container.querySelector('[data-testid="bed-frame"]');
    const lining = frame?.querySelector('[data-inner-wall="front"]');
    const boards = frame?.querySelector('[data-wall="front"]');
    expect(frame).not.toBeNull();
    expect(lining).not.toBeNull();
    expect(boards).not.toBeNull();
    expect(
      Boolean(lining && boards && lining.compareDocumentPosition(boards) & Node.DOCUMENT_POSITION_FOLLOWING),
    ).toBe(true);
  });
});

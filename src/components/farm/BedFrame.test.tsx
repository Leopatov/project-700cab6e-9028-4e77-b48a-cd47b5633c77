import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BedFrame } from "./BedFrame";

describe("structural frame rendering", () => {
  it("renders four posts, four lining walls and four mitred caps across both layers", () => {
    const { container } = render(
      <svg>
        <BedFrame layer="rear" />
        <BedFrame layer="interior" />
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

  it("lets the soil cover the lower inside lining before the exterior timber is painted", () => {
    const { container } = render(
      <svg>
        <BedFrame layer="interior" />
        <polygon data-testid="bed-soil-surface" />
        <BedFrame layer="front" />
      </svg>,
    );
    const lining = container.querySelector('[data-inner-wall="front"]');
    const soil = container.querySelector('[data-testid="bed-soil-surface"]');
    const boards = container.querySelector('[data-wall="front"]');
    expect(lining).not.toBeNull();
    expect(soil).not.toBeNull();
    expect(boards).not.toBeNull();
    expect(Boolean(lining && soil && lining.compareDocumentPosition(soil) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(Boolean(soil && boards && soil.compareDocumentPosition(boards) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });
});

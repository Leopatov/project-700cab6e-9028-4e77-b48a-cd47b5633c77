import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BedFrame } from "./BedFrame";

describe("structural frame rendering", () => {
  it("renders four posts, four lining walls and four mitred caps across both layers", () => {
    const { container } = render(
      <svg>
        <BedFrame layer="rear" />
        <BedFrame layer="interior" />
        <BedFrame layer="rear-overlay" />
        <BedFrame layer="front" />
      </svg>,
    );
    expect(container.querySelectorAll('[data-layer="rear"] [data-post], [data-layer="front"] [data-post]')).toHaveLength(4);
    const farPost = container.querySelector('[data-layer="rear"] [data-post="0.32-0.32"]');
    expect(farPost?.querySelectorAll('[data-post-face="front"], [data-post-face="side"]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-layer="rear"] [data-inner-wall], [data-layer="interior"] [data-inner-wall]')).toHaveLength(4);
    expect(container.querySelectorAll('[data-layer="rear"] [data-rim], [data-layer="front"] [data-rim]')).toHaveLength(4);
  });

  it("provides a rear overlay layer to cover foliage at the back edge", () => {
    const { container } = render(
      <svg>
        <BedFrame layer="rear-overlay" />
      </svg>,
    );
    const overlay = container.querySelector('[data-layer="rear-overlay"]');
    expect(overlay?.querySelectorAll("[data-inner-wall]")).toHaveLength(2);
    expect(overlay?.querySelectorAll("[data-rim]")).toHaveLength(2);
    expect(overlay?.querySelectorAll("[data-post]")).toHaveLength(1);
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

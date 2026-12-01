import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BedFrame } from "./BedFrame";
import { H, POST, POST_RISE, iso, postRearFaceQuad, pts } from "./bed-geometry";

describe("structural frame rendering", () => {
  it("renders four posts, four lining walls and four mitred caps across both layers", () => {
    const { container } = render(
      <svg>
        <BedFrame layer="rear" />
        <BedFrame layer="interior" />
        <BedFrame layer="rear-overlay" />
        <BedFrame layer="front" />
        <BedFrame layer="far-post-overlay" />
      </svg>,
    );
    const posts = container.querySelectorAll(
      '[data-layer="front"] [data-post], [data-layer="far-post-overlay"] [data-post]',
    );
    expect(posts).toHaveLength(4);
    const rearFarPost = container.querySelector('[data-layer="rear"] [data-post="0.32-0.32"]');
    expect(rearFarPost?.querySelectorAll("[data-post-face]")).toHaveLength(2);
    const expectedFaces: Record<string, string[]> = {
      "0.32-0.32": ["back", "left"],
      "0.32-3": ["front"],
      "6.4-0.32": ["side"],
      "6.4-3": ["front", "side"],
    };
    posts.forEach((post) => {
      const position = post.getAttribute("data-post") ?? "";
      const expected = expectedFaces[position];
      expect(expected).toBeDefined();
      const renderedFaces = Array.from(post.querySelectorAll("[data-post-face]")).map((face) =>
        face.getAttribute("data-post-face"),
      );
      expect(renderedFaces).toEqual(expected);
      const braces = Array.from(post.querySelectorAll("[data-post-brace-face]"));
      expect(braces.map((brace) => brace.getAttribute("data-post-brace-face"))).toEqual(
        position === "0.32-0.32" ? [] : expected,
      );
      braces.forEach((brace) => {
        expect(brace.querySelector("[data-post-brace]")).not.toBeNull();
        expect(brace.querySelectorAll("[data-brace-rivet]")).toHaveLength(2);
      });
    });
    expect(container.querySelectorAll("[data-post-brace]")).toHaveLength(4);
    expect(container.querySelectorAll("[data-brace-rivet]")).toHaveLength(8);
    const leftPost = container.querySelector('[data-post="0.32-3"]');
    const rightPost = container.querySelector('[data-post="6.4-0.32"]');
    expect(leftPost?.querySelector('[data-post-face="front"]')).not.toBeNull();
    expect(leftPost?.querySelector('[data-post-face="side"]')).toBeNull();
    expect(rightPost?.querySelector('[data-post-face="side"]')).not.toBeNull();
    expect(rightPost?.querySelector('[data-post-face="front"]')).toBeNull();
    expect(
      container.querySelectorAll(
        '[data-layer="rear"] [data-inner-wall], [data-layer="interior"] [data-inner-wall]',
      ),
    ).toHaveLength(4);
    expect(
      container.querySelectorAll('[data-layer="rear"] [data-rim], [data-layer="front"] [data-rim]'),
    ).toHaveLength(4);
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
    expect(overlay?.querySelectorAll("[data-post]")).toHaveLength(0);
  });

  it("paints the far corner post as a final overlay above the wall and rim layers", () => {
    const { container } = render(
      <svg>
        <BedFrame layer="rear" />
        <BedFrame layer="interior" />
        <BedFrame layer="rear-overlay" />
        <BedFrame layer="front" />
        <BedFrame layer="far-post-overlay" />
      </svg>,
    );
    const rear = container.querySelector('[data-layer="rear"]');
    const front = container.querySelector('[data-layer="front"]');
    const postLayer = container.querySelector('[data-layer="far-post-overlay"]');
    const farPost = postLayer?.querySelector('[data-post="0.32-0.32"]');
    const follows = (a: Element | null, b: Element | null) =>
      Boolean(a && b && a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(farPost).not.toBeNull();
    expect(farPost?.querySelectorAll("[data-post-face]")).toHaveLength(2);
    expect(farPost?.querySelectorAll("polygon")).toHaveLength(3);
    const rearFarPost = container.querySelector('[data-layer="rear"] [data-post="0.32-0.32"]');
    expect(
      rearFarPost?.querySelectorAll('[data-post-face="back"], [data-post-face="left"]'),
    ).toHaveLength(2);
    expect(follows(rear, front)).toBe(true);
    expect(follows(front, postLayer)).toBe(true);
  });

  it("overlays only the rear upper segments from H to the cap, never the wall-height body", () => {
    const { container } = render(
      <svg>
        <BedFrame layer="far-post-overlay" />
      </svg>,
    );
    const post = container.querySelector("[data-post]");
    const cap = post?.querySelector("[data-post-cap]");
    expect(cap).not.toBeNull();
    for (const face of ["back", "left"] as const) {
      const segment = post?.querySelector(`[data-post-face="${face}"]`);
      expect(segment?.getAttribute("points")).toBe(pts(postRearFaceQuad(POST, POST, face, H)));
      expect(segment?.getAttribute("points")).not.toBe(pts(postRearFaceQuad(POST, POST, face)));
      expect(
        Boolean(
          segment && cap && segment.compareDocumentPosition(cap) & Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      ).toBe(true);
    }
    expect(
      post?.querySelectorAll(
        "[data-post-brace], [data-post-face='front'], [data-post-face='side']",
      ),
    ).toHaveLength(0);
    expect(cap?.getAttribute("points")).toBe(
      pts([
        [0, 0, H + POST_RISE],
        [POST, 0, H + POST_RISE],
        [POST, POST, H + POST_RISE],
        [0, POST, H + POST_RISE],
      ]),
    );
    // The contrast edge must also stop at rim height, not extend down the walls.
    expect(post?.querySelector("polyline")?.getAttribute("points")).toBe(
      [iso(0, 0, H), iso(0, 0, H + POST_RISE)].map((p) => p.join(",")).join(" "),
    );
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
    expect(
      Boolean(
        lining && soil && lining.compareDocumentPosition(soil) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);
    expect(
      Boolean(
        soil && boards && soil.compareDocumentPosition(boards) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);
  });
});

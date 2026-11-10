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
});

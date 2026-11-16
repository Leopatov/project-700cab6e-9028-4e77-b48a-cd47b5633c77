import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FarmEnvironment } from "./FarmEnvironment";

describe("FarmEnvironment", () => {
  it("keeps the pond and bridge in the background layer", () => {
    const { container } = render(
      <svg>
        <FarmEnvironment layer="background" />
      </svg>,
    );

    const pond = container.querySelector('[data-scenery="pond"]');
    expect(pond).not.toBeNull();
    expect(pond!.querySelector('[data-scenery="bridge"]')).not.toBeNull();
    expect(container.querySelectorAll('[data-scenery="additional-bed"]')).toHaveLength(0);
  });

  it("keeps additional beds in the foreground layer", () => {
    const { container } = render(
      <svg>
        <FarmEnvironment layer="foreground" />
      </svg>,
    );

    expect(container.querySelector('[data-scenery="pond"]')).toBeNull();
    expect(container.querySelectorAll('[data-scenery="additional-bed"]')).toHaveLength(2);
  });

  it("renders three staggered water ripples", () => {
    const { container } = render(
      <svg>
        <FarmEnvironment layer="background" />
      </svg>,
    );

    const ripples = Array.from(container.querySelectorAll(".pond-ripple"));
    expect(ripples).toHaveLength(3);
    expect(ripples.map((ripple) => (ripple as SVGPathElement).style.animationDelay)).toEqual([
      "0s",
      "1.2s",
      "2.4s",
    ]);
  });

  it("animates water subtly and keeps it still when reduced motion is requested", () => {
    const styles = readFileSync("src/styles.css", "utf8");
    const reducedMotion = styles.split("@media (prefers-reduced-motion: reduce) {").at(-1) ?? "";

    expect(styles).toContain("@keyframes pond-ripple");
    expect(styles).toContain("animation: pond-ripple 5.2s ease-in-out infinite;");
    expect(reducedMotion).toMatch(/\.pond-ripple\s*\{[^}]*animation:\s*none !important;[^}]*\}/s);
  });

  it("renders layered tree canopies and preserves the existing fruit markers", () => {
    const { container } = render(
      <svg>
        <FarmEnvironment layer="background" />
        <FarmEnvironment layer="foreground" />
      </svg>,
    );

    const trees = Array.from(container.querySelectorAll('[data-scenery="tree"]'));
    expect(trees).toHaveLength(5);
    trees.forEach((tree) => {
      expect(tree.querySelectorAll("[data-foliage-mass]").length).toBeGreaterThanOrEqual(4);
    });

    const fruitBearingTrees = trees.filter(
      (tree) => tree.querySelectorAll("[data-fruit]").length > 0,
    );
    expect(fruitBearingTrees).toHaveLength(4);
    fruitBearingTrees.forEach((tree) => {
      expect(tree.querySelectorAll("[data-fruit]")).toHaveLength(4);
    });
  });
});

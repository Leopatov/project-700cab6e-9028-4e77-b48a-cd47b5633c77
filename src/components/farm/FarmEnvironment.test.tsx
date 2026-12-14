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
    const beds = Array.from(container.querySelectorAll('[data-scenery="additional-bed"]'));
    expect(beds).toHaveLength(2);
    expect(beds.map((bed) => bed.getAttribute("data-purpose"))).toEqual([
      "seedlings",
      "pollinator-garden",
    ]);
    expect(beds.map((bed) => bed.querySelector("[data-bed-sign]")?.textContent?.trim())).toEqual([
      "РАССАДА",
      "ЦВЕТНИК",
    ]);
    beds.forEach((bed) => {
      expect(bed.querySelector("[role], [onclick], [onClick]")).toBeNull();
    });
    expect(container.querySelector('g[aria-hidden="true"][pointer-events="none"]')).not.toBeNull();
  });

  it("keeps auxiliary bed geometry and softly grounds soil and all 24 plants", () => {
    const { container } = render(
      <svg>
        <FarmEnvironment layer="foreground" />
      </svg>,
    );
    const beds = Array.from(container.querySelectorAll('[data-scenery="additional-bed"]'));
    expect(beds.map((bed) => bed.getAttribute("transform"))).toEqual([
      "translate(283 538)",
      "translate(524 587)",
    ]);
    beds.forEach((bed) => {
      const purpose = bed.getAttribute("data-purpose");
      const soil = bed.querySelector("[data-extra-bed-soil]");
      expect(soil?.getAttribute("clip-path")).toBe(`url(#extra-bed-inset-${purpose})`);
      expect(bed.querySelector("clipPath polygon")?.getAttribute("points")).toBe(
        "-87,-15 18,-66 102,-27 -4,24",
      );
      expect(
        bed.querySelector('[data-scenery-surface="additional-bed-top"]')?.getAttribute("points"),
      ).toBe("-101,-15 18,-74 116,-27 -4,33");
      expect(Array.from(soil?.children ?? []).map((child) => child.tagName)).toEqual([
        "polygon",
        "polygon",
        "g",
        "g",
        "g",
        "g",
      ]);
      expect(soil?.querySelectorAll("[data-bed-furrow]")).toHaveLength(3);
      const wallContact = soil?.querySelector("[data-bed-wall-contact]");
      expect(wallContact?.querySelectorAll("path")).toHaveLength(2);
      wallContact?.querySelectorAll("path").forEach((path) => {
        expect(Number(path.getAttribute("opacity"))).toBeGreaterThan(0);
        expect(Number(path.getAttribute("opacity"))).toBeLessThanOrEqual(0.2);
      });
      const plants = Array.from(bed.querySelectorAll("[data-bed-plant]"));
      expect(plants).toHaveLength(12);
      expect(new Set(plants.map((plant) => plant.getAttribute("transform"))).size).toBe(12);
      plants.forEach((plant, index) => {
        const row = Math.floor(index / 4);
        const col = index % 4;
        const x = (purpose === "seedlings" ? -61 : -59) + row * 27 + col * 23;
        expect(plant.getAttribute("transform")).toBe(
          `translate(${x} ${-24 + row * 13 - col * 11})`,
        );
        expect(plant.firstElementChild?.hasAttribute("data-bed-plant-contact")).toBe(true);
        expect(plant.firstElementChild?.getAttribute("fill")).toBe(
          `url(#extra-bed-contact-${purpose})`,
        );
        expect(
          (soil?.compareDocumentPosition(plant) ?? 0) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
      });
      const stops = bed.querySelectorAll(`#extra-bed-contact-${purpose} stop`);
      expect(Array.from(stops).map((stop) => stop.getAttribute("stop-opacity"))).toEqual([
        "0.3",
        "0.12",
        "0",
      ]);
      expect(bed.lastElementChild?.hasAttribute("data-bed-sign")).toBe(true);
      expect(bed.querySelectorAll("[role], [tabindex], [onclick]")).toHaveLength(0);
    });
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

  it("adds a slow, reduced-motion-safe breeze to meadow grass", () => {
    const styles = readFileSync("src/styles.css", "utf8");
    const reducedMotion = styles.split("@media (prefers-reduced-motion: reduce) {").at(-1) ?? "";

    expect(styles).toContain("@keyframes meadow-breeze");
    expect(styles).toContain("animation: meadow-breeze 6.8s ease-in-out infinite;");
    expect(styles).toContain("transform: rotate(-1.2deg);");
    expect(styles).toContain("transform: rotate(1.2deg);");
    expect(reducedMotion).toMatch(/\.meadow-sway,[\s\S]*?animation:\s*none !important;/);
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

  it("keeps tree crowns restrained, layered, and grounded", () => {
    const { container } = render(
      <svg>
        <FarmEnvironment layer="background" />
        <FarmEnvironment layer="foreground" />
      </svg>,
    );

    const trees = Array.from(container.querySelectorAll('[data-scenery="tree"]'));
    expect(trees).toHaveLength(5);

    trees.forEach((tree) => {
      expect(tree.querySelectorAll("[data-foliage-mass]")).toHaveLength(5);
      const rejectedDecorations = tree.querySelectorAll(
        "[data-foliage-cluster], [data-foliage-detail]",
      );
      expect(rejectedDecorations).toHaveLength(0);

      const groundShadow = tree.querySelector("ellipse");
      expect(groundShadow?.getAttribute("cy")).toBe("10");
      expect(groundShadow?.getAttribute("rx")).toBe("48");
      expect(groundShadow?.getAttribute("ry")).toBe("15");
      expect(groundShadow?.getAttribute("fill")).toBe("var(--farm-shadow)");

      expect(tree.querySelector('path[fill="var(--farm-wood-dark)"]')).not.toBeNull();
      expect(tree.querySelector('path[stroke="var(--farm-wood)"]')).not.toBeNull();

      const highlights = tree.querySelector('g[stroke="var(--farm-leaf-light)"]');
      expect(highlights?.querySelectorAll("path")).toHaveLength(4);
    });

    const source = readFileSync("src/components/farm/FarmEnvironment.tsx", "utf8");
    expect(source).not.toContain("farm-canopy-volume");
  });

  it("grounds tree trunks and building bases with the shared contact shadow", () => {
    const { container } = render(
      <svg>
        <FarmEnvironment layer="background" />
        <FarmEnvironment layer="foreground" />
      </svg>,
    );

    const cases = [
      {
        owner: '[data-scenery="tree"]',
        shadow: '[data-scenery-shadow="tree"]',
        count: 5,
        offset: "translate(3 6)",
      },
      {
        owner: '[data-scenery="cottage"]',
        shadow: '[data-scenery-shadow="cottage"]',
        count: 1,
        offset: "translate(4 7)",
      },
      {
        owner: '[data-scenery="barn"]',
        shadow: '[data-scenery-shadow="barn"]',
        count: 1,
        offset: "translate(4 7)",
      },
    ];

    cases.forEach(({ owner: ownerSelector, shadow: shadowSelector, count, offset }) => {
      const owners = Array.from(container.querySelectorAll(ownerSelector));
      expect(owners).toHaveLength(count);

      owners.forEach((owner) => {
        const shadow = owner.querySelector(shadowSelector);
        expect(shadow).not.toBeNull();
        expect(owner.firstElementChild).toBe(shadow);
        expect(shadow?.getAttribute("fill")).toBe("var(--farm-shadow)");
        expect(shadow?.getAttribute("filter")).toBe("url(#farm-environment-contact-shadow)");
        expect(shadow?.getAttribute("transform")).toBe(offset);
        expect(Number(shadow?.getAttribute("opacity"))).toBeGreaterThan(0);
        expect(Number(shadow?.getAttribute("opacity"))).toBeLessThanOrEqual(0.22);
      });
    });
  });

  it("keeps local trunk and wall AO behind unchanged silhouettes in both layers", () => {
    const { container } = render(
      <svg>
        <FarmEnvironment layer="background" />
        <FarmEnvironment layer="foreground" />
      </svg>,
    );
    const layers = Array.from(container.querySelectorAll("svg > g"));
    expect(layers).toHaveLength(2);
    expect(layers.map((layer) => layer.querySelectorAll("[data-scenery-ao]").length)).toEqual([
      5, 2,
    ]);
    const trees = Array.from(container.querySelectorAll('[data-scenery="tree"]'));
    expect(trees.map((tree) => tree.getAttribute("transform"))).toEqual([
      "translate(23 206) scale(0.85)",
      "translate(808 111) scale(0.92)",
      "translate(363 29) scale(0.6)",
      "translate(755 529) scale(1)",
      "translate(119 584) scale(0.72)",
    ]);
    const owners = [
      ...trees,
      ...Array.from(container.querySelectorAll('[data-scenery="cottage"], [data-scenery="barn"]')),
    ];
    expect(owners).toHaveLength(7);
    owners.forEach((owner) => {
      const type = owner.getAttribute("data-scenery");
      const wide = owner.querySelector(`[data-scenery-shadow="${type}"]`);
      const ao = owner.querySelector(`[data-scenery-ao="${type}"]`);
      expect(ao).not.toBeNull();
      expect(owner.firstElementChild).toBe(wide);
      expect(wide?.nextElementSibling).toBe(ao);
      expect(ao?.getAttribute("filter")).toBe("url(#farm-environment-contact-shadow)");
      expect(ao?.getAttribute("pointer-events")).toBe("none");
      expect(Number(ao?.getAttribute("opacity"))).toBeGreaterThan(0);
      expect(Number(ao?.getAttribute("opacity"))).toBeLessThanOrEqual(0.14);
      expect(owner.querySelectorAll("[role], [tabindex], [onclick]")).toHaveLength(0);
      expect(owner.closest('g[aria-hidden="true"][pointer-events="none"]')).not.toBeNull();
      if (type === "tree") {
        expect(ao?.getAttribute("fill")).toBe("var(--farm-shadow)");
        expect(["cy", "rx", "ry"].map((attr) => ao?.getAttribute(attr))).toEqual(["6", "12", "4"]);
        expect(ao?.nextElementSibling?.getAttribute("d")).toBe("M-7 5 L-5 -58 L8 -60 L7 5 Z");
        expect(["cy", "rx", "ry"].map((attr) => wide?.getAttribute(attr))).toEqual([
          "10",
          "48",
          "15",
        ]);
      } else {
        expect(owner.getAttribute("transform")).toBe(
          type === "barn" ? "translate(570 10) scale(.9)" : "translate(175 12)",
        );
        expect(ao?.getAttribute("d")).toBe("M-87 45 L5 87 L83 48");
        expect(ao?.getAttribute("stroke")).toBe("var(--farm-shadow)");
        expect(ao?.getAttribute("fill")).toBe("none");
        expect(ao?.getAttribute("stroke-width")).toBe("6");
        expect(ao?.nextElementSibling?.getAttribute("points")).toBe("-87,-13 5,29 5,87 -87,45");
        expect(ao?.nextElementSibling?.nextElementSibling?.getAttribute("points")).toBe(
          "5,29 44,-59.5 83,-8 83,48 5,87",
        );
        expect(["cx", "cy", "rx", "ry"].map((attr) => wide?.getAttribute(attr))).toEqual([
          "12",
          "58",
          "111",
          "28",
        ]);
      }
    });
  });

  it("grounds the animal pen, pond bank, and bridge with soft contact shadows", () => {
    const { container } = render(
      <svg>
        <FarmEnvironment layer="background" />
      </svg>,
    );

    const filter = container.querySelector("#farm-environment-contact-shadow");
    expect(filter?.querySelector("feGaussianBlur")?.getAttribute("stdDeviation")).toBe("3.5");

    const cases = [
      {
        owner: '[data-scenery="animal-pen"]',
        shadow: '[data-scenery-shadow="animal-pen"]',
        surface: '[data-scenery-surface="animal-pen-ground"]',
        offset: "translate(3 8)",
      },
      {
        owner: '[data-scenery="pond"]',
        shadow: '[data-scenery-shadow="pond-bank"]',
        surface: '[data-scenery-surface="pond-bank"]',
        offset: "translate(3 7)",
      },
      {
        owner: '[data-scenery="bridge"]',
        shadow: '[data-scenery-shadow="bridge-deck"]',
        surface: '[data-scenery-surface="bridge-underdeck"]',
        offset: "translate(0 4)",
      },
    ];

    cases.forEach((testCase) => {
      const {
        owner: ownerSelector,
        shadow: shadowSelector,
        surface: surfaceSelector,
        offset,
      } = testCase;
      const owner = container.querySelector(ownerSelector);
      const shadow = owner?.querySelector(shadowSelector);
      const surface = owner?.querySelector(surfaceSelector);

      expect(shadow).not.toBeNull();
      expect(surface).not.toBeNull();
      expect(owner?.firstElementChild).toBe(shadow);
      expect(shadow?.nextElementSibling).toBe(surface);
      expect(shadow?.getAttribute("fill")).toBe("var(--farm-shadow)");
      expect(shadow?.getAttribute("filter")).toBe("url(#farm-environment-contact-shadow)");
      expect(shadow?.getAttribute("transform")).toBe(offset);
      expect(Number(shadow?.getAttribute("opacity"))).toBeGreaterThan(0);
      expect(Number(shadow?.getAttribute("opacity"))).toBeLessThanOrEqual(0.22);
    });
  });

  it("grounds both foreground garden beds with the shared soft contact shadow", () => {
    const { container } = render(
      <svg>
        <FarmEnvironment layer="background" />
        <FarmEnvironment layer="foreground" />
      </svg>,
    );

    const beds = Array.from(container.querySelectorAll('[data-scenery="additional-bed"]'));
    expect(beds).toHaveLength(2);

    beds.forEach((bed) => {
      const shadow = bed.querySelector('[data-scenery-shadow="additional-bed"]');
      const surface = bed.querySelector('[data-scenery-surface="additional-bed-top"]');

      expect(shadow).not.toBeNull();
      expect(surface).not.toBeNull();
      expect(bed.firstElementChild).toBe(shadow);
      expect(shadow?.nextElementSibling).toBe(surface);
      expect(shadow?.getAttribute("filter")).toBe("url(#farm-environment-contact-shadow)");
      expect(shadow?.getAttribute("transform")).toBe("translate(2 10)");
      expect(Number(shadow?.getAttribute("opacity"))).toBe(0.18);
    });
  });

  it("adds restrained flower, grass, and stone patches to the open farm ground", () => {
    const { container } = render(
      <svg>
        <FarmEnvironment layer="background" />
      </svg>,
    );

    const patches = Array.from(container.querySelectorAll('[data-scenery="meadow-patch"]'));
    expect(patches).toHaveLength(4);
    expect(patches.map((patch) => patch.getAttribute("transform"))).toEqual([
      "translate(84 477) scale(0.78)",
      "translate(515 124) scale(0.68)",
      "translate(690 520) scale(0.86)",
      "translate(818 170) scale(0.72)",
    ]);

    const phaseOffsets = [0, -1200, -2600, -4000];
    expect(patches.map((patch) => patch.getAttribute("data-meadow-phase-offset-ms"))).toEqual(
      phaseOffsets.map(String),
    );

    patches.forEach((patch, patchIndex) => {
      const shadow = patch.querySelector('[data-scenery-shadow="meadow-patch"]');
      expect(patch.firstElementChild).toBe(shadow);
      expect(shadow?.getAttribute("filter")).toBe("url(#farm-environment-contact-shadow)");
      const blades = Array.from(patch.querySelectorAll<SVGPathElement>("[data-meadow-blade]"));
      expect(blades).toHaveLength(6);
      expect(blades.every((blade) => blade.classList.contains("meadow-sway"))).toBe(true);
      const phaseOffset = phaseOffsets[patchIndex] ?? 0;
      expect(blades.map((blade) => blade.style.animationDelay)).toEqual(
        Array.from({ length: 6 }, (_, index) => `${phaseOffset + index * 160}ms`),
      );
      expect(patch.querySelectorAll("[data-meadow-flower]")).toHaveLength(3);
      expect(patch.querySelectorAll("[role], [onclick], [onClick]")).toHaveLength(0);
    });
  });

  it("defines the contact-shadow filter once across both environment layers", () => {
    const { container } = render(
      <svg>
        <FarmEnvironment layer="background" />
        <FarmEnvironment layer="foreground" />
      </svg>,
    );

    expect(container.querySelectorAll("filter#farm-environment-contact-shadow")).toHaveLength(1);

    const shadows = container.querySelectorAll("[data-scenery-shadow]");
    expect(shadows).toHaveLength(16);
    shadows.forEach((shadow) => {
      expect(shadow.getAttribute("filter")).toBe("url(#farm-environment-contact-shadow)");
    });
  });
});

import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { WATER_FX_LIFETIME_MS } from "@/game/fx-timing";
import type { GameState } from "@/game/logic";
import { GardenScene } from "./GardenScene";

const baseState: GameState = {
  version: 1,
  crop: "radish",
  day: 1,
  stage: "loosened",
  weeds: true,
  moisture: 50,
  health: 80,
  daysInStage: 0,
  compost: 0,
  harvested: 0,
  harvests: 0,
  wateredToday: 0,
  testMode: false,
  lastYield: 0,
  log: [],
  nextId: 1,
};

const groupsClippedTo = (container: HTMLElement, id: "soilClip" | "soilInset" | "weedClip") =>
  Array.from(container.querySelectorAll(`g[clip-path="url(#${id})"]`));

const SHADE_SELECTOR = 'polygon[fill="url(#soilShade)"]';

describe("GardenScene soil clipping", () => {
  it("keeps all 18 mature plant canopies un-clipped so foliage can rise above the wooden rim", () => {
    const { container } = render(
      <GardenScene state={{ ...baseState, stage: "sprout" }} fx={null} />,
    );

    const canopies = container.querySelector('[data-testid="plant-canopies"]');
    const cells = Array.from(container.querySelectorAll("[data-plant-cell]"));

    expect(canopies).not.toBeNull();
    expect(canopies).not.toHaveAttribute("clip-path");
    expect(container.querySelector("clipPath#plantClip")).toBeNull();
    expect(cells).toHaveLength(18);

    const xs = cells.map((cell) => Number(cell.getAttribute("data-world-x")));
    const ys = cells.map((cell) => Number(cell.getAttribute("data-world-y")));
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(1.1);
    expect(Math.max(...xs)).toBeLessThanOrEqual(5.31);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0.95);
    expect(Math.max(...ys)).toBeLessThanOrEqual(2.05);

    const scales = cells.map((cell) => Number(cell.getAttribute("data-plant-scale")));
    expect(Math.min(...scales)).toBeGreaterThanOrEqual(0.78);
    expect(Math.max(...scales)).toBeLessThanOrEqual(0.95);
    expect(Math.max(...scales) - Math.min(...scales)).toBeGreaterThan(0.1);

    const middleRow = cells.filter((cell) => Number(cell.getAttribute("data-world-y")) === 1.5);
    const edgeCanopies = middleRow.filter((cell) => {
      const x = Number(cell.getAttribute("data-world-x"));
      return x === 1.1 || x === 5.3;
    });
    const fullerCanopies = middleRow.filter((cell) => {
      const x = Number(cell.getAttribute("data-world-x"));
      return x === 2.78 || x === 3.62;
    });
    const averageScale = (group: Element[]) =>
      group.reduce((sum, cell) => sum + Number(cell.getAttribute("data-plant-scale")), 0) /
      group.length;
    expect(averageScale(fullerCanopies)).toBeGreaterThan(averageScale(edgeCanopies));
  });

  it("keeps ground grass behind the rear frame, soil inside the frame, and front timber above the soil", () => {
    const { container } = render(<GardenScene state={baseState} fx={null} />);
    const shadow = container.querySelector('[data-testid="bed-drop-shadow"]');
    const contact = container.querySelector('[data-testid="bed-ground-contact"]');
    const grass = container.querySelector('[data-testid="bed-base-grass"]');
    const rear = container.querySelector('[data-testid="bed-frame"][data-layer="rear"]');
    const soil = container.querySelector('[data-testid="bed-soil-surface"]');
    const rearOverlay = container.querySelector(
      '[data-testid="bed-frame"][data-layer="rear-overlay"]',
    );
    const front = container.querySelector('[data-testid="bed-frame"][data-layer="front"]');
    const farPost = container.querySelector(
      '[data-testid="bed-frame"][data-layer="far-post-overlay"]',
    );
    const precedes = (a: Element | null, b: Element | null) =>
      Boolean(a && b && a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

    expect(shadow).not.toBeNull();
    expect(contact).not.toBeNull();
    expect(grass).not.toBeNull();
    expect(rear).not.toBeNull();
    expect(soil).not.toBeNull();
    expect(rearOverlay).not.toBeNull();
    expect(front).not.toBeNull();
    expect(farPost).not.toBeNull();
    expect(precedes(shadow, contact)).toBe(true);
    expect(precedes(contact, grass)).toBe(true);
    expect(precedes(grass, rear)).toBe(true);
    expect(precedes(rear, soil)).toBe(true);
    expect(precedes(soil, rearOverlay)).toBe(true);
    expect(precedes(rearOverlay, front)).toBe(true);
    expect(precedes(front, farPost)).toBe(true);
  });

  it("defines a separate inset clip for soil decor, narrower than the soil fill clip", () => {
    const { container } = render(<GardenScene state={baseState} fx={null} />);

    const fill = container.querySelector("clipPath#soilClip polygon");
    const inset = container.querySelector("clipPath#soilInset polygon");
    expect(fill).not.toBeNull();
    expect(inset).not.toBeNull();
    // The inset clip must be a different, narrower polygon than the soil fill.
    expect(inset!.getAttribute("points")).not.toBe(fill!.getAttribute("points"));
  });

  it("keeps crumbs and furrows inside the inset clip, without the shade gradient", () => {
    const { container } = render(<GardenScene state={baseState} fx={null} />);

    const decor = groupsClippedTo(container, "soilInset").find(
      (g) => g.querySelector('[data-testid="soil-furrow"]') !== null,
    );
    expect(decor).toBeDefined();
    // Furrows are drawn inside the inset group.
    expect(decor?.querySelectorAll('[data-testid="soil-furrow"]')).toHaveLength(3);
    // Crumbs are drawn inside the inset group too.
    expect(decor!.querySelectorAll("ellipse").length).toBeGreaterThan(0);
    // The shade gradient must not be clipped by the inset.
    expect(decor!.querySelector(SHADE_SELECTOR)).toBeNull();
  });

  it("clips the soil shade gradient to the full soil outline", () => {
    const { container } = render(<GardenScene state={baseState} fx={null} />);

    const shade = groupsClippedTo(container, "soilClip").find(
      (g) => g.querySelector(SHADE_SELECTOR) !== null,
    );
    expect(shade).toBeDefined();
    expect(shade!.querySelector(SHADE_SELECTOR)).not.toBeNull();
  });

  it("clips weeds to a dedicated inset mask and paints the rear wall over their foliage", () => {
    const { container } = render(<GardenScene state={baseState} fx={null} />);

    const weeds = container.querySelector("g.weeds-layer");
    const weedMask = container.querySelector("clipPath#weedClip polygon");
    const soilMask = container.querySelector("clipPath#soilClip polygon");
    const rearOverlay = container.querySelector(
      '[data-testid="bed-frame"][data-layer="rear-overlay"]',
    );
    expect(weeds).not.toBeNull();
    expect(weedMask).not.toBeNull();
    expect(soilMask).not.toBeNull();
    expect(weeds!.getAttribute("clip-path")).toBe("url(#weedClip)");
    expect(weedMask!.getAttribute("points")).not.toBe(soilMask!.getAttribute("points"));
    expect(rearOverlay).not.toBeNull();
    expect(
      Boolean(
        weeds &&
        rearOverlay &&
        weeds.compareDocumentPosition(rearOverlay) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);
  });

  it("shows all 18 seed pockets only when the composted bed is ready to sow", () => {
    const ready = render(
      <GardenScene
        state={{ ...baseState, stage: "composted", weeds: false, compost: 2 }}
        fx={null}
      />,
    );

    const markerGroup = ready.container.querySelector('[data-testid="planting-cell-markers"]');
    const markers = Array.from(
      ready.container.querySelectorAll('[data-testid="planting-cell-marker"]'),
    );
    const positions = new Set(
      markers.map((marker) =>
        [marker.getAttribute("data-world-x"), marker.getAttribute("data-world-y")].join(":"),
      ),
    );

    expect(markerGroup?.getAttribute("clip-path")).toBe("url(#soilInset)");
    expect(markerGroup?.getAttribute("pointer-events")).toBe("none");
    expect(markerGroup?.getAttribute("data-cell-count")).toBe("18");
    expect(markers).toHaveLength(18);
    expect(positions.size).toBe(18);
    expect(ready.container.querySelector("svg")?.getAttribute("aria-label")).toContain(
      "18 посадочных мест",
    );

    const loosened = render(<GardenScene state={{ ...baseState, stage: "loosened" }} fx={null} />);
    expect(
      loosened.container.querySelectorAll('[data-testid="planting-cell-marker"]'),
    ).toHaveLength(0);

    const sown = render(<GardenScene state={{ ...baseState, stage: "sown" }} fx={null} />);
    expect(sown.container.querySelectorAll('[data-testid="planting-cell-marker"]')).toHaveLength(0);
  });

  it("clips harvest holes to the inset clip", () => {
    const { container } = render(
      <GardenScene state={{ ...baseState, stage: "harvested" }} fx={null} />,
    );

    const holes = groupsClippedTo(container, "soilInset").find(
      (g) => g.querySelector('ellipse[fill="#2A180E"]') !== null,
    );
    expect(holes).toBeDefined();
    expect(holes!.querySelectorAll('ellipse[fill="#2A180E"]').length).toBeGreaterThan(0);
    // No inset group may carry the shade gradient.
    for (const g of groupsClippedTo(container, "soilInset")) {
      expect(g.querySelector(SHADE_SELECTOR)).toBeNull();
    }
  });
});

describe("shallow soil furrows", () => {
  const precedes = (a: Element | null, b: Element | null) =>
    Boolean(a && b && a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

  it("keeps three continuous inset channels behind seed pockets and timber, with ordered relief layers", () => {
    const { container } = render(
      <GardenScene state={{ ...baseState, stage: "composted", weeds: false }} fx={null} />,
    );
    const rows = Array.from(container.querySelectorAll('[data-testid="soil-furrow"]'));
    expect(rows.map((row) => Number(row.getAttribute("data-world-row")))).toEqual([
      0.95, 1.5, 2.05,
    ]);
    for (const row of rows) {
      expect(row).toHaveAttribute("clip-path", "url(#soilInset)");
      expect(row).toHaveAttribute("pointer-events", "none");
      expect(
        Array.from(row.children).map((layer) => layer.getAttribute("data-furrow-layer")),
      ).toEqual(["depression", "contact", "ridge", "clods"]);
      expect(row.querySelector('[data-furrow-layer="depression"]')?.getAttribute("d")).toMatch(
        /^M.+ Z$/,
      );
      expect(row.querySelectorAll("line")).toHaveLength(0);
      expect(precedes(row, container.querySelector('[data-testid="planting-cell-markers"]'))).toBe(
        true,
      );
      expect(
        precedes(row, container.querySelector('[data-testid="bed-frame"][data-layer="front"]')),
      ).toBe(true);
    }
    const markers = Array.from(container.querySelectorAll('[data-testid="planting-cell-marker"]'));
    expect(markers).toHaveLength(18);
    expect(markers.map((marker) => Number(marker.getAttribute("data-world-y"))).sort()).toEqual([
      0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 2.05, 2.05, 2.05, 2.05,
      2.05, 2.05,
    ]);
  });

  it("does not show cultivation channels on unprepared soil", () => {
    const { container } = render(
      <GardenScene state={{ ...baseState, stage: "cleared" }} fx={null} />,
    );
    expect(container.querySelectorAll('[data-testid="soil-furrow"]')).toHaveLength(0);
  });

  it.each(["radish", "carrot"] as const)(
    "preserves channel geometry and all 18 %s root cells across dry, normal and wet soil",
    (crop) => {
      const captures = [10, 65, 95].map((moisture) => {
        const state = { ...baseState, crop, stage: "root" as const, moisture, weeds: false };
        const original = JSON.stringify(state);
        const { container } = render(<GardenScene state={state} fx={null} />);
        const rows = Array.from(container.querySelectorAll('[data-testid="soil-furrow"]'));
        expect(rows).toHaveLength(3);
        expect(container.querySelectorAll("[data-plant-cell]")).toHaveLength(18);
        expect(container.querySelectorAll("[data-root-body]")).toHaveLength(18);
        expect(
          precedes(rows[0] ?? null, container.querySelector('[data-testid="plant-canopies"]')),
        ).toBe(true);
        expect(JSON.stringify(state)).toBe(original);
        expect(container.querySelector('ellipse[fill="#9FC3D6"]') !== null).toBe(moisture === 95);
        expect(container.querySelector('g[stroke="var(--farm-soil-light)"]') !== null).toBe(
          moisture === 10,
        );
        return {
          paths: rows.map((row) =>
            row.querySelector('[data-furrow-layer="depression"]')?.getAttribute("d"),
          ),
          cells: Array.from(container.querySelectorAll("[data-plant-cell]")).map((cell) => [
            cell.getAttribute("transform"),
            cell.getAttribute("data-world-x"),
            cell.getAttribute("data-world-y"),
          ]),
          band: rows[0]?.getAttribute("data-moisture-band"),
        };
      });
      expect(captures.map((capture) => capture.band)).toEqual(["dry", "good", "over"]);
      expect(captures[0]?.paths).toEqual(captures[1]?.paths);
      expect(captures[1]?.paths).toEqual(captures[2]?.paths);
      expect(captures[0]?.cells).toEqual(captures[1]?.cells);
      expect(captures[1]?.cells).toEqual(captures[2]?.cells);
    },
  );
});

describe("watering FX timing", () => {
  it("keeps the permanent can visible and the last staggered drops mounted", () => {
    const { container } = render(
      <GardenScene
        state={baseState}
        fx={{ type: "water", key: 1, water: { liters: 6, method: "can" } }}
      />,
    );

    const can = container.querySelector('[data-testid="watering-can"]');
    expect(can).not.toBeNull();
    expect(can?.getAttribute("opacity")).not.toBe("0");
    expect(container.querySelector('[data-testid="fx-water-can"] .fx-can')).toBeNull();

    const styles = readFileSync("src/styles.css", "utf8");
    const dropDuration = Number(
      styles.match(/\.fx-fall\s*\{\s*animation:\s*fx-fall\s+([\d.]+)s/)?.[1],
    );

    expect(dropDuration).toBe(1.1);
    // The latest shower drop is delayed 1.16s, then needs the full 1.1s fall animation.
    expect(WATER_FX_LIFETIME_MS).toBeGreaterThanOrEqual(1160 + dropDuration * 1000);
  });
});

describe("reduced-motion action feedback", () => {
  const styles = readFileSync("src/styles.css", "utf8");
  const reducedMotion = styles.split("@media (prefers-reduced-motion: reduce) {").at(-1) ?? "";

  it("keeps one-shot action feedback visible without animating it", () => {
    expect(reducedMotion).toContain("animation: none !important;");
    expect(reducedMotion).toContain(`.fx-fall,
  .fx-pop,
  .fx-puff {
    opacity: 1;
    transform: none;
  }`);
  });
});

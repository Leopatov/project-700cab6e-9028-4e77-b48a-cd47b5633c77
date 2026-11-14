import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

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
      (g) => g.querySelector("line") !== null,
    );
    expect(decor).toBeDefined();
    // Furrows are drawn inside the inset group.
    expect(decor!.querySelectorAll("line").length).toBeGreaterThan(0);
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


describe("reduced-motion action feedback", () => {
  const styles = readFileSync(new URL("../../styles.css", import.meta.url), "utf8");
  const reducedMotion = styles.split("@media (prefers-reduced-motion: reduce) {").at(-1) ?? "";

  it("keeps one-shot action feedback visible without animating it", () => {
    const staticParticles = /\\.fx-fall,\\s*\\.fx-pop,\\s*\\.fx-puff\\s*\\{[^}]*opacity:\\s*1;/s;
    const staticWateringCan = /\\.fx-can\\s*\\{[^}]*opacity:\\s*1;[^}]*transform:\\s*rotate\\(-22deg\\);/s;

    expect(reducedMotion).toContain("animation: none !important;");
    expect(reducedMotion).toMatch(staticParticles);
    expect(reducedMotion).toMatch(staticWateringCan);
  });
});

import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { CropId, Stage } from "@/game/logic";
import { Plant } from "./Plant";

const crops: CropId[] = ["radish", "carrot"];
const stages: Stage[] = ["sown", "sprout", "leaves", "root", "mature"];

function draw(crop: CropId, stage: Stage) {
  return render(
    <svg>
      <Plant crop={crop} stage={stage} band="good" health={80} />
    </svg>,
  );
}

describe.each(crops)("%s roots on the soil", (crop) => {
  it.each(stages)("renders %s with a root only from root formation onward", (stage) => {
    const { container } = draw(crop, stage);
    const roots = container.querySelectorAll("[data-root-body]");
    expect(roots).toHaveLength(stage === "root" || stage === "mature" ? 1 : 0);
    expect(container.querySelectorAll("path, ellipse").length).toBeGreaterThan(0);
    expect(container.querySelector("[data-root-shoulder] .plant-sway")).toBeNull();
  });

  it("increases the actual shoulder path width and exposed height at maturity, keeping the tip buried", () => {
    const bounds = (stage: Stage) => {
      const { container } = draw(crop, stage);
      const body = container.querySelector("[data-root-body]");
      const d = body?.getAttribute("d") ?? "";
      const numbers = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
      const xs = numbers.filter((_, i) => i % 2 === 0);
      const ys = numbers.filter((_, i) => i % 2 === 1);
      expect(d).toMatch(/^M0 -\d+ C/);
      expect(d).toMatch(/ Z$/);
      expect(container.querySelector("[data-root-soil-contact]")).not.toBeNull();
      expect(Math.max(...ys)).toBeLessThanOrEqual(3);
      return { width: Math.max(...xs) - Math.min(...xs), height: -Math.min(...ys) };
    };
    const root = bounds("root");
    const mature = bounds("mature");
    expect(root.height).toBe(crop === "carrot" ? 12 : 10);
    expect(mature.height).toBe(crop === "carrot" ? 19 : 16);
    expect(mature.width / root.width).toBeGreaterThan(1.4);
    expect(mature.height / root.height).toBeGreaterThan(1.5);
  });
});

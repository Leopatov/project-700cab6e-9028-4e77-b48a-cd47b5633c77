import { describe, expect, it } from "vitest";
import { applyWater, createInitialState, type Stage } from "./logic";
import { recommendedWaterMethod } from "./watering-guide";

describe("watering method guidance", () => {
  it.each(["sown", "sprout"] as const)("recommends shower for %s", (stage) => {
    expect(recommendedWaterMethod(stage)).toBe("shower");
  });

  it.each(["leaves", "root", "mature"] as const)("recommends can for %s", (stage) => {
    expect(recommendedWaterMethod(stage)).toBe("can");
  });

  it.each<Stage | null | undefined>([
    "overgrown",
    "cleared",
    "loosened",
    "composted",
    "harvested",
    null,
    undefined,
  ])("has no recommendation for %s", (stage) => {
    expect(recommendedWaterMethod(stage)).toBeNull();
  });

  it.each([2, 4, 6] as const)("both methods have equal stat effects at %i liters", (liters) => {
    const state = { ...createInitialState(), stage: "sown" as const, moisture: 20 };
    const can = applyWater(state, liters, "can").state;
    const shower = applyWater(state, liters, "shower").state;
    expect(shower.moisture).toBe(20 + liters * 7);
    expect(shower.moisture).toBe(can.moisture);
    expect(shower.health).toBe(state.health);
    expect(shower.health).toBe(can.health);
    expect(shower.lastYield).toBe(state.lastYield);
    expect(shower.lastYield).toBe(can.lastYield);
  });
});

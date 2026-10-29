import { describe, expect, it } from "vitest";
import { applyAction, canDo, createInitialState, moistureBand, nextDay } from "./logic";

const run = (...acts: Parameters<typeof applyAction>[1][]) =>
  acts.reduce((s, a) => applyAction(s, a).state, createInitialState());

describe("radish cycle rules", () => {
  it("cannot sow before the bed is cleared, loosened and composted", () => {
    expect(canDo(createInitialState(), "sow").ok).toBe(false);
    expect(canDo(run("weed", "loosen"), "sow").ok).toBe(false);
    expect(canDo(run("weed", "loosen", "compost"), "sow").ok).toBe(true);
  });

  it("cannot water before sowing", () => {
    expect(canDo(run("weed", "loosen", "compost"), "water").ok).toBe(false);
    expect(canDo(run("weed", "loosen", "compost", "sow"), "water").ok).toBe(true);
  });

  it("uses fixed moisture bands", () => {
    expect(moistureBand(24)).toBe("dry");
    expect(moistureBand(39)).toBe("low");
    expect(moistureBand(60)).toBe("good");
    expect(moistureBand(85)).toBe("wet");
    expect(moistureBand(90)).toBe("over");
  });

  it("grows to mature with care and allows harvest only then", () => {
    let s = run("weed", "loosen", "compost", "sow");
    for (let i = 0; i < 30 && s.stage !== "mature"; i++) {
      expect(canDo(s, "harvest").ok).toBe(false);
      if (s.weeds) s = applyAction(s, "weed").state;
      if (s.moisture < 45) s = applyAction(s, "water").state;
      s = nextDay(s).state;
    }
    expect(s.stage).toBe("mature");
    const h = applyAction(s, "harvest").state;
    expect(h.harvested).toBeGreaterThan(0);
    expect(h.stage).toBe("harvested");
  });

  it("overwatering lowers health the next day", () => {
    let s = run("weed", "loosen", "compost", "sow", "water", "water");
    expect(moistureBand(s.moisture)).toBe("over");
    s = nextDay(s).state;
    expect(s.health).toBeLessThan(100);
  });
});

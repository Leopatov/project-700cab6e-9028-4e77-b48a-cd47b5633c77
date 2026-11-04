import { describe, expect, it } from "vitest";
import {
  applyAction,
  applyWater,
  canDo,
  createInitialState,
  moistureBand,
  nextDay,
  setCrop,
  daysLeft,
} from "./logic";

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

describe("carrot rules", () => {
  const prep = () => setCrop(run("weed", "loosen", "compost"), "carrot").state;

  it("can switch crop before sowing but not while growing", () => {
    expect(prep().crop).toBe("carrot");
    const growing = applyAction(run("weed", "loosen", "compost"), "sow").state;
    expect(setCrop(growing, "carrot").state.crop).toBe("radish");
  });

  it("grows longer than radish: 15 days vs 11", () => {
    expect(daysLeft(applyAction(prep(), "sow").state)).toBe(15);
    expect(daysLeft(applyAction(run("weed", "loosen", "compost"), "sow").state)).toBe(11);
  });

  it("uses its own moisture bands", () => {
    expect(moistureBand(20, "carrot")).toBe("low");
    expect(moistureBand(70, "carrot")).toBe("wet");
    expect(moistureBand(82, "carrot")).toBe("over");
  });

  it("weeds hurt carrot harder than radish", () => {
    const c = { ...applyAction(prep(), "sow").state, weeds: true, moisture: 50 };
    const r = { ...c, crop: "radish" as const };
    expect(nextDay(c).state.health).toBeLessThan(nextDay(r).state.health);
  });
});

describe("applyWater", () => {
  const sown = () => ({ ...run("weed", "loosen", "compost", "sow"), moisture: 20 });

  it.each([
    [2, 34],
    [4, 48],
    [6, 62],
  ] as const)("%i л adds the right moisture", (l, m) => {
    const r = applyWater(sown(), l, "can");
    expect(r.state.moisture).toBe(m);
    expect(r.state.wateredToday).toBe(1);
  });

  it("refuses before sowing", () => {
    const s = run("weed", "loosen", "compost");
    const r = applyWater(s, 4, "shower");
    expect(r.state).toBe(s);
    expect(r.tone).toBe("info");
  });

  it("warns on overflow and caps at 100", () => {
    const r = applyWater({ ...sown(), moisture: 70 }, 6, "shower");
    expect(r.state.moisture).toBe(100);
    expect(r.tone).toBe("warning");
    expect(r.message).toMatch(/перелив/i);
  });

  it("applyAction('water') still adds +28 (4 л)", () => {
    expect(applyAction(sown(), "water").state.moisture).toBe(48);
  });
});

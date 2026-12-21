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
  restore,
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

  it("refuses another watering once the crop-specific wet band is reached", () => {
    const radish = { ...sown(), moisture: 80 };
    const carrot = { ...sown(), crop: "carrot" as const, moisture: 70 };

    expect(canDo(radish, "water").ok).toBe(false);
    expect(canDo(carrot, "water").ok).toBe(false);

    const refused = applyWater(radish, 2, "can");
    expect(refused.state).toBe(radish);
    expect(refused.tone).toBe("info");
  });

  it("still allows watering at the upper edge of the crop's good band", () => {
    expect(canDo({ ...sown(), moisture: 75 }, "water").ok).toBe(true);
    expect(canDo({ ...sown(), crop: "carrot" as const, moisture: 68 }, "water").ok).toBe(true);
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

describe("save restoration", () => {
  const validSave = {
    ...createInitialState(),
    day: 4,
    crop: "carrot" as const,
    stage: "sprout" as const,
    moisture: 52,
    log: [{ id: 8, day: 4, kind: "stage" as const, text: "Появились всходы." }],
    nextId: 9,
  };

  it("restores a valid saved game without changing known fields", () => {
    expect(restore(validSave)).toEqual(validSave);
  });

  it("fills fields missing from an older v1 save with safe defaults", () => {
    const restored = restore({ version: 1, day: 3, stage: "cleared" });

    expect(restored).not.toBeNull();
    expect(restored).toMatchObject({
      version: 1,
      crop: "radish",
      day: 3,
      stage: "cleared",
      moisture: 46,
      health: 100,
      testMode: false,
    });
  });

  it.each([
    null,
    [],
    "not a save",
    {},
    { ...validSave, version: 2 },
    { ...validSave, day: 0 },
    { ...validSave, day: 1.5 },
    { ...validSave, stage: "unknown" },
    { ...validSave, crop: "tomato" },
    { ...validSave, moisture: 101 },
    { ...validSave, health: -1 },
    { ...validSave, compost: 3 },
    { ...validSave, weeds: "false" },
    { ...validSave, log: {} },
  ])("rejects malformed top-level save data %#", (raw) => {
    expect(restore(raw)).toBeNull();
  });

  it("drops malformed and duplicate log entries and prevents nextId collisions", () => {
    const restored = restore({
      ...validSave,
      nextId: 2,
      log: [
        { id: 3, day: 4, kind: "stage", text: "Valid entry" },
        { id: 3, day: 4, kind: "tip", text: "Duplicate id" },
        { id: 4, day: 0, kind: "tip", text: "Invalid day" },
        { id: 5, day: 4, kind: "unknown", text: "Invalid kind" },
        { id: 6, day: 4, kind: "tip", text: "" },
        { id: 7, day: 4, kind: "tip", text: "x".repeat(501) },
      ],
    });

    expect(restored?.log).toEqual([{ id: 3, day: 4, kind: "stage", text: "Valid entry" }]);
    expect(restored?.nextId).toBe(4);
  });

  it("ignores unknown properties instead of spreading them into game state", () => {
    const restored = restore({ ...validSave, injected: { unsafe: true } });

    expect(restored).not.toBeNull();
    expect(restored).not.toHaveProperty("injected");
  });
});

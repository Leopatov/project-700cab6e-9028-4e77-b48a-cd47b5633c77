import { describe, expect, it } from "vitest";
import { H, L, PLANKS, POST, W, plankBands, plankQuad } from "./bed-geometry";

describe("bed frame geometry", () => {
  it("boards tile the full wall height without gaps or overlaps", () => {
    const b = plankBands();
    expect(b).toHaveLength(PLANKS);
    expect(b[0]![0]).toBe(0);
    expect(b[b.length - 1]![1]).toBe(H);
    for (let i = 1; i < b.length; i++) expect(b[i]![0]).toBe(b[i - 1]![1]);
  });

  it("front and side boards end exactly at the corner post", () => {
    const f = plankQuad("front", 0, 10);
    const s = plankQuad("side", 0, 10);
    expect(Math.max(...f.map((p) => p[0]))).toBeCloseTo(L - POST);
    expect(Math.max(...s.map((p) => p[1]))).toBeCloseTo(W - POST);
    expect(f.every((p) => p[1] === W)).toBe(true);
    expect(s.every((p) => p[0] === L)).toBe(true);
  });
});

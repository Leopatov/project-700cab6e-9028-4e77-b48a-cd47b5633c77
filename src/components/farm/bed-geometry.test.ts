import { describe, expect, it } from "vitest";
import {
  CORNER_POSTS,
  DECOR_INSET,
  EDGES,
  FLOOR_HEIGHT,
  H,
  L,
  PLANKS,
  PLANK_GAP,
  POST,
  POST_RISE,
  postRearFaceQuad,
  REAR_POST_MITER_INSET,
  POST_BRACE_INSET,
  POST_BRACE_Z0,
  POST_BRACE_Z1,
  postBraceQuad,
  postBraceRivetPoints,
  SOIL_GAP,
  SOIL_HEIGHT,
  SOIL_JOIN_OVERLAP,
  WEED_SAFE_INSET,
  T,
  W,
  innerWallQuad,
  plankBands,
  plankQuad,
  rimQuad,
  soilQuad,
} from "./bed-geometry";

describe("bed frame geometry", () => {
  it("bounds both rear upper faces exactly above the rim with a shared vertical corner", () => {
    const back = postRearFaceQuad(POST, POST, "back", H);
    const left = postRearFaceQuad(POST, POST, "left", H);
    expect(POST_RISE).toBe(10);
    expect(back).toEqual([
      [0, 0, H + 10],
      [POST, 0, H + 10],
      [POST, 0, H],
      [0, 0, H],
    ]);
    expect(left).toEqual([
      [0, 0, H + 10],
      [0, POST, H + 10],
      [0, POST, H],
      [0, 0, H],
    ]);
    for (const post of CORNER_POSTS) {
      for (const face of ["back", "left"] as const) {
        const quad = postRearFaceQuad(post.x, post.y, face, H);
        expect(quad.map((p) => p[2])).toEqual([H + 10, H + 10, H, H]);
        expect(quad.every((p) => (p[2] ?? -1) >= H)).toBe(true);
      }
    }
  });

  it("matches corner post thickness to the mitred rim thickness", () => {
    expect(POST).toBe(T);
  });
  it("uses three full-height boards separated by narrow recessed shadow reveals", () => {
    const b = plankBands();
    expect(b).toHaveLength(PLANKS);
    expect(b[0]![0]).toBe(0);
    expect(b[b.length - 1]![1]).toBeCloseTo(H);
    expect(PLANK_GAP).toBeGreaterThan(0);
    for (let i = 1; i < b.length; i++) {
      expect(b[i]![0]).toBeCloseTo(b[i - 1]![1] + PLANK_GAP);
    }
  });

  it("front and side boards end exactly at the corner post", () => {
    const f = plankQuad("front", 0, 10);
    const s = plankQuad("side", 0, 10);
    expect(Math.max(...f.map((p) => p[0]))).toBeCloseTo(L - POST);
    expect(Math.max(...s.map((p) => p[1]))).toBeCloseTo(W - POST);
    expect(f.every((p) => p[1] === W)).toBe(true);
    expect(s.every((p) => p[0] === L)).toBe(true);
  });

  it("defines all four structural corner posts with both camera-facing faces", () => {
    expect(CORNER_POSTS.map(({ x, y }) => [x, y])).toEqual([
      [POST, POST],
      [POST, W],
      [L, POST],
      [L, W],
    ]);
    expect(CORNER_POSTS.map(({ faces }) => [...faces])).toEqual([
      ["back", "left"],
      ["front"],
      ["side"],
      ["front", "side"],
    ]);
  });

  it("keeps each metal corner strap and its rivets inside the matching post face", () => {
    for (const { x, y } of CORNER_POSTS) {
      const front = postBraceQuad(x, y, "front");
      const side = postBraceQuad(x, y, "side");
      const frontRivets = postBraceRivetPoints(x, y, "front");
      const sideRivets = postBraceRivetPoints(x, y, "side");

      expect(front).toHaveLength(4);
      expect(side).toHaveLength(4);
      expect(front.every((p) => p[1] === y && p[0] > x - POST && p[0] < x)).toBe(true);
      expect(side.every((p) => p[0] === x && p[1] > y - POST && p[1] < y)).toBe(true);
      expect(front.map((p) => p[2])).toEqual([
        POST_BRACE_Z1,
        POST_BRACE_Z1,
        POST_BRACE_Z0,
        POST_BRACE_Z0,
      ]);
      expect(side.map((p) => p[2])).toEqual([
        POST_BRACE_Z1,
        POST_BRACE_Z1,
        POST_BRACE_Z0,
        POST_BRACE_Z0,
      ]);
      expect(frontRivets).toHaveLength(2);
      expect(sideRivets).toHaveLength(2);
      expect(
        frontRivets.every(
          (p) => p[1] === y && p[0] > x - POST + POST_BRACE_INSET && p[0] < x - POST_BRACE_INSET,
        ),
      ).toBe(true);
      expect(
        sideRivets.every(
          (p) => p[0] === x && p[1] > y - POST + POST_BRACE_INSET && p[1] < y - POST_BRACE_INSET,
        ),
      ).toBe(true);
    }
    expect(POST_BRACE_Z0).toBeGreaterThan(0);
    expect(POST_BRACE_Z1).toBeGreaterThan(POST_BRACE_Z0);
    expect(POST_BRACE_Z1).toBeLessThan(H + 6);
    expect(POST_BRACE_INSET).toBeGreaterThan(0);
    expect(POST_BRACE_INSET * 2).toBeLessThan(POST);
  });

  it("moves both visible rear cap mitres outward to one shared point across the far post", () => {
    const back = innerWallQuad("back");
    const left = innerWallQuad("left");
    const backCap = rimQuad("back");
    const leftCap = rimQuad("left");
    const backJoin = back[0];
    const leftJoin = left[1];

    expect(REAR_POST_MITER_INSET).toBeGreaterThan(0);
    expect(REAR_POST_MITER_INSET).toBeLessThan(POST);
    expect(backJoin).toEqual(leftJoin);
    expect(backJoin).toEqual(backCap[3]);
    expect(leftJoin).toEqual(leftCap[2]);
    expect(backJoin?.[0]).toBeCloseTo(POST - REAR_POST_MITER_INSET);
    expect(backJoin?.[1]).toBeCloseTo(POST - REAR_POST_MITER_INSET);
    // The common endpoint stays on the far post's outer-to-inner 45-degree diagonal.
    expect(backJoin?.[0]).toBeCloseTo(backJoin?.[1] ?? NaN);
    expect(backJoin?.[0]).toBeLessThan(POST);
    expect(backJoin?.[1]).toBeLessThan(POST);
  });

  it("joins the visible inner wall tops exactly to the inside edges of the corner posts", () => {
    const front = innerWallQuad("front")
      .slice(0, 2)
      .map(([x, y, z]) => [x, y, z])
      .sort((a, b) => a[0]! - b[0]!);
    const side = innerWallQuad("side")
      .slice(0, 2)
      .map(([x, y, z]) => [x, y, z])
      .sort((a, b) => a[1]! - b[1]!);

    expect(front).toEqual([
      [T, W - T, H],
      [L - T, W - T, H],
    ]);
    expect(side).toEqual([
      [L - T, T, H],
      [L - T, W - T, H],
    ]);
  });

  it("four inner walls share their corner edges and reach below the soil", () => {
    expect(EDGES).toHaveLength(4);
    for (const edge of EDGES) {
      const q = innerWallQuad(edge);
      expect(q.map((p) => p[2])).toEqual([H, H, FLOOR_HEIGHT, FLOOR_HEIGHT]);
      for (const [index, p] of q.slice(0, 2).entries()) {
        const matches = EDGES.filter((other) => other !== edge)
          .flatMap(innerWallQuad)
          .filter((v) => v[0] === p[0] && v[1] === p[1] && v[2] === H);
        expect(matches).toHaveLength(1);
      }
    }
    expect(FLOOR_HEIGHT).toBeLessThan(SOIL_HEIGHT);
    expect(SOIL_HEIGHT).toBeLessThan(H);
  });

  it("joins the soil surface under the inner lining without a green perimeter gap", () => {
    expect(SOIL_JOIN_OVERLAP).toBeGreaterThan(0);
    expect(SOIL_JOIN_OVERLAP).toBeLessThan(T);
    const surface = soilQuad();
    expect(surface[0]).toEqual([
      POST - REAR_POST_MITER_INSET - SOIL_JOIN_OVERLAP,
      POST - REAR_POST_MITER_INSET - SOIL_JOIN_OVERLAP,
      SOIL_HEIGHT,
    ]);
    expect(surface[1]?.[0]).toBeCloseTo(L - T + SOIL_JOIN_OVERLAP);
    expect(surface[2]?.[1]).toBeCloseTo(W - T + SOIL_JOIN_OVERLAP);
  });

  it("keeps decorative soil and weeds within deliberate inner masks", () => {
    expect(SOIL_GAP).toBeGreaterThan(0);
    expect(DECOR_INSET).toBeGreaterThan(0);
    expect(WEED_SAFE_INSET).toBeGreaterThan(0);
    const detailInset = SOIL_GAP + DECOR_INSET + SOIL_JOIN_OVERLAP;
    const weedInset = detailInset + WEED_SAFE_INSET;
    const detail = soilQuad(detailInset)[0]!;
    const weeds = soilQuad(weedInset)[0]!;
    expect(detail[0]).toBeCloseTo(POST - REAR_POST_MITER_INSET + SOIL_GAP + DECOR_INSET);
    expect(detail[1]).toBeCloseTo(POST - REAR_POST_MITER_INSET + SOIL_GAP + DECOR_INSET);
    expect(detail[2]).toBe(SOIL_HEIGHT);
    expect(weeds[0]).toBeCloseTo(
      POST - REAR_POST_MITER_INSET + SOIL_GAP + DECOR_INSET + WEED_SAFE_INSET,
    );
    expect(weeds[1]).toBeCloseTo(
      POST - REAR_POST_MITER_INSET + SOIL_GAP + DECOR_INSET + WEED_SAFE_INSET,
    );
    expect(weeds[2]).toBe(SOIL_HEIGHT);
  });

  it("aligns both cap ends at all four corner post diagonals", () => {
    const back = rimQuad("back");
    const left = rimQuad("left");
    const side = rimQuad("side");
    const front = rimQuad("front");
    const xy = (point: (typeof back)[number] | undefined) => (point ? [point[0], point[1]] : null);

    // Far corner: back cap and left cap share the post's outer-to-inner diagonal.
    expect([xy(back[0]), xy(back[3])]).toEqual([
      [0, 0],
      [POST - REAR_POST_MITER_INSET, POST - REAR_POST_MITER_INSET],
    ]);
    expect([xy(left[1]), xy(left[2])]).toEqual([
      [0, 0],
      [POST - REAR_POST_MITER_INSET, POST - REAR_POST_MITER_INSET],
    ]);

    // Left corner: left cap and front cap share the same 45-degree post diagonal.
    expect([xy(left[0]), xy(left[3])]).toEqual([
      [0, W],
      [POST, W - POST],
    ]);
    expect([xy(front[1]), xy(front[2])]).toEqual([
      [0, W],
      [POST, W - POST],
    ]);

    // Right corner: back cap and side cap share the same 45-degree post diagonal.
    expect([xy(back[1]), xy(back[2])]).toEqual([
      [L, 0],
      [L - POST, POST],
    ]);
    expect([xy(side[0]), xy(side[3])]).toEqual([
      [L, 0],
      [L - POST, POST],
    ]);

    // Near corner: side cap and front cap share the same 45-degree post diagonal.
    expect([xy(side[1]), xy(side[2])]).toEqual([
      [L, W],
      [L - POST, W - POST],
    ]);
    expect([xy(front[0]), xy(front[3])]).toEqual([
      [L, W],
      [L - POST, W - POST],
    ]);
  });

  it("all four rim boards share exact 45 degree mitres and tile the perimeter", () => {
    let area = 0;
    for (const edge of EDGES) {
      const q = rimQuad(edge);
      area +=
        Math.abs(
          q.reduce((sum, p, i) => {
            const next = q[(i + 1) % q.length];
            return next ? sum + p[0] * next[1] - next[0] * p[1] : sum;
          }, 0),
        ) / 2;
      for (const [pairIndex, [outer, inner]] of [
        [q[0], q[3]],
        [q[1], q[2]],
      ].entries()) {
        if (!outer || !inner) throw new Error("Missing mitre endpoint");
        const isFarPostJoint =
          (edge === "back" && pairIndex === 0) || (edge === "left" && pairIndex === 1);
        const expectedMitreSpan = isFarPostJoint ? POST - REAR_POST_MITER_INSET : POST;
        expect(Math.abs(outer[0] - inner[0])).toBeCloseTo(expectedMitreSpan);
        expect(Math.abs(outer[1] - inner[1])).toBeCloseTo(expectedMitreSpan);
        expect(
          EDGES.filter((e) => e !== edge)
            .map((e) => rimQuad(e))
            .filter(
              (r) =>
                r.some((p) => p[0] === outer[0] && p[1] === outer[1]) &&
                r.some((p) => p[0] === inner[0] && p[1] === inner[1]),
            ),
        ).toHaveLength(1);
      }
    }
    const rectangularRimArea = L * W - (L - 2 * T) * (W - 2 * T);
    const rearJointAreaReduction = ((L + W - 4 * POST) * REAR_POST_MITER_INSET) / 2;
    expect(area).toBeCloseTo(rectangularRimArea - rearJointAreaReduction);
  });
});

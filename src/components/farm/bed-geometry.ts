/** Pure isometric geometry for the main garden bed (no React, no game state). */
export const S = 64;
export const L = 6.4;
export const W = 3;
export const H = 34; // rim height
export const T = 0.24; // rim thickness
export const OX = 306;
export const OY = 150;
export const PLANKS = 3; // horizontal boards per visible wall
export const POST = 0.2; // corner post size (world units)
export const POST_RISE = 5; // posts stand slightly above the rim

export type P3 = [number, number, number?];

export function iso(x: number, y: number, z = 0): [number, number] {
  return [OX + (x - y) * S * 0.866, OY + (x + y) * S * 0.45 - z];
}
export const pts = (arr: P3[]) => arr.map(([x, y, z]) => iso(x, y, z ?? 0).join(",")).join(" ");

/** Vertical bands [z0, z1] of each board, bottom to top; they tile 0..H exactly. */
export function plankBands(n = PLANKS, h = H): [number, number][] {
  return Array.from({ length: n }, (_, i) => [(h * i) / n, (h * (i + 1)) / n]);
}

export type Wall = "front" | "side";
/** World-space quad of a board on the front (y=W) or right side (x=L) wall, between the posts. */
export function plankQuad(wall: Wall, z0: number, z1: number): P3[] {
  if (wall === "front")
    return [
      [POST, W, z1],
      [L - POST, W, z1],
      [L - POST, W, z0],
      [POST, W, z0],
    ];
  return [
    [L, POST, z1],
    [L, W - POST, z1],
    [L, W - POST, z0],
    [L, POST, z0],
  ];
}

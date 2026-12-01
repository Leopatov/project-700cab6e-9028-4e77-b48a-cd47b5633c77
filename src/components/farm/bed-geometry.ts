/** Pure isometric geometry for the main garden bed (no React, no game state). */
export const S = 64;
export const L = 6.4;
export const W = 3;
export const H = 42; // taller wall gives the bed a clearly raised, substantial profile
export const T = 0.32; // thicker rim and matching corner posts
export const OX = 306;
export const OY = 150;
export const PLANKS = 3; // horizontal boards per visible wall
export const POST = T; // corner posts must match the rim thickness exactly
export const REAR_POST_MITER_INSET = 0.08; // pull the two rear cap mitres outward along the far post diagonal
export const POST_RISE = 10; // equal short timber reveals remain readable on narrow screens
export const POST_BRACE_INSET = 0.045; // leave a small timber reveal around each metal plate
export const POST_BRACE_Z0 = 14;
export const POST_BRACE_Z1 = 22;
export const SOIL_HEIGHT = H - 16; // visibly below the upper rim
export const FLOOR_HEIGHT = SOIL_HEIGHT - 5;
export const SOIL_GAP = 0.12; // breathing room for soil details, not for the soil surface
export const DECOR_INSET = 0.16;
export const SOIL_JOIN_OVERLAP = 0.035; // hidden overlap under the inner timber lining
export const WEED_SAFE_INSET = 0.22; // keeps weed crowns away from the rear and side walls;
export const RIM_DEPTH = 4.5; // readable wooden fascia below the cap
export const PLANK_GAP = 0.85; // narrow dark reveals separate the three real boards
export type Edge = "back" | "left" | "side" | "front";
export const CORNER_POSTS = [
  // The far post body sits behind the rear walls; its cap is redrawn above the finished rim.
  { x: POST, y: POST, faces: ["back", "left"] },
  // The left corner exposes only the front-facing wall plane.
  { x: POST, y: W, faces: ["front"] },
  // The right corner exposes only the right-side wall plane.
  { x: L, y: POST, faces: ["side"] },
  // The near corner is the only post with both camera-facing exterior planes.
  { x: L, y: W, faces: ["front", "side"] },
] as const;
export const EDGES: Edge[] = ["back", "left", "side", "front"];

/** Clockwise mitred caps: neighbouring caps share the exact diagonal of each corner post. */
export function rimQuad(edge: Edge, z = H): P3[] {
  const corners: Record<Edge, [number, number][]> = {
    back: [
      [0, 0],
      [L, 0],
      [L - POST, POST],
      [POST - REAR_POST_MITER_INSET, POST - REAR_POST_MITER_INSET],
    ],
    left: [
      [0, W],
      [0, 0],
      [POST - REAR_POST_MITER_INSET, POST - REAR_POST_MITER_INSET],
      [POST, W - POST],
    ],
    side: [
      [L, 0],
      [L, W],
      [L - POST, W - POST],
      [L - POST, POST],
    ],
    front: [
      [L, W],
      [0, W],
      [POST, W - POST],
      [L - POST, W - POST],
    ],
  };
  return corners[edge].map(([x, y]) => [x, y, z]);
}

/** Inner walls reuse the exact miter endpoints of their rim caps, so both rear joints coincide. */
export function innerWallQuad(edge: Edge): P3[] {
  const q = rimQuad(edge);
  const a = q[3];
  const b = q[2];
  if (!a || !b) return [];
  return [a, b, [b[0], b[1], FLOOR_HEIGHT], [a[0], a[1], FLOOR_HEIGHT]];
}

export type PostBraceFace = "front" | "side";

/** Rear-facing post planes; an H lower bound exposes only timber above the rim. */
export function postRearFaceQuad(x: number, y: number, face: "back" | "left", bottom = 0): P3[] {
  const top = H + POST_RISE;
  const x0 = x - POST;
  const y0 = y - POST;
  return face === "back"
    ? [
        [x0, y0, top],
        [x, y0, top],
        [x, y0, bottom],
        [x0, y0, bottom],
      ]
    : [
        [x0, y0, top],
        [x0, y, top],
        [x0, y, bottom],
        [x0, y0, bottom],
      ];
}

/** A slim metal strap fitted flush to one of the two camera-facing post faces. */
export function postBraceQuad(x: number, y: number, face: PostBraceFace): P3[] {
  const x0 = x - POST;
  const y0 = y - POST;
  if (face === "front") {
    return [
      [x0 + POST_BRACE_INSET, y, POST_BRACE_Z1],
      [x - POST_BRACE_INSET, y, POST_BRACE_Z1],
      [x - POST_BRACE_INSET, y, POST_BRACE_Z0],
      [x0 + POST_BRACE_INSET, y, POST_BRACE_Z0],
    ];
  }
  return [
    [x, y0 + POST_BRACE_INSET, POST_BRACE_Z1],
    [x, y - POST_BRACE_INSET, POST_BRACE_Z1],
    [x, y - POST_BRACE_INSET, POST_BRACE_Z0],
    [x, y0 + POST_BRACE_INSET, POST_BRACE_Z0],
  ];
}

/** Two countersunk rivets on each strap, positioned inside the plate margins. */
export function postBraceRivetPoints(x: number, y: number, face: PostBraceFace): P3[] {
  const span = POST - 2 * POST_BRACE_INSET;
  const z = (POST_BRACE_Z0 + POST_BRACE_Z1) / 2;
  return [0.24, 0.76].map((t): P3 =>
    face === "front"
      ? [x - POST + POST_BRACE_INSET + span * t, y, z]
      : [x, y - POST + POST_BRACE_INSET + span * t, z],
  );
}

export function soilQuad(extraInset = 0, z = SOIL_HEIGHT): P3[] {
  // Keep the soil tucked just inside the shortened rear miter and under every inner wall.
  const d = POST - SOIL_JOIN_OVERLAP + extraInset;
  const rearD = POST - REAR_POST_MITER_INSET - SOIL_JOIN_OVERLAP + extraInset;
  return [
    [rearD, rearD, z],
    [L - d, d, z],
    [L - d, W - d, z],
    [d, W - d, z],
  ];
}

export type P3 = [number, number, number?];

export function iso(x: number, y: number, z = 0): [number, number] {
  return [OX + (x - y) * S * 0.866, OY + (x + y) * S * 0.45 - z];
}
export const pts = (arr: P3[]) => arr.map(([x, y, z]) => iso(x, y, z ?? 0).join(",")).join(" ");

/** Vertical bands [z0, z1] of each board, bottom to top, with a narrow recessed shadow reveal. */
export function plankBands(n = PLANKS, h = H): [number, number][] {
  const gap = n > 1 ? PLANK_GAP : 0;
  const boardHeight = (h - gap * (n - 1)) / n;
  return Array.from({ length: n }, (_, i): [number, number] => {
    const z0 = i * (boardHeight + gap);
    return [z0, z0 + boardHeight];
  });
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

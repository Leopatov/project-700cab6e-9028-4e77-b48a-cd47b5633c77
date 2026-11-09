import {
  H,
  L,
  W,
  POST,
  POST_RISE,
  T,
  iso,
  plankBands,
  plankQuad,
  pts,
  type Wall,
} from "./bed-geometry";

/** Decorative wooden box of the main bed: boards, posts, rim cap and fasteners. No game state. */
const WOOD = {
  front: ["#C98E4F", "#D49A57", "#CF9552"],
  side: ["#A9713A", "#B57B40", "#AE763C"],
  grain: "#8A5A2B",
  seam: "#5E3A1A",
  knot: "#7A4D25",
  bevel: "#F0C68A",
  screw: "#4A4038",
};

function Board({ wall, i, z0, z1 }: { wall: Wall; i: number; z0: number; z1: number }) {
  const front = wall === "front";
  const along = (t: number, z: number) =>
    front ? iso(POST + t * (L - 2 * POST), W, z) : iso(L, POST + t * (W - 2 * POST), z);
  const mid = (z0 + z1) / 2;
  const grain = [0.18, 0.47, 0.76].map((t, k) => {
    const a = along(t - 0.06, mid + (k % 2 ? 2 : -2));
    const b = along(t + 0.08, mid + (k % 2 ? 1 : -1));
    return `M${a.join(" ")} Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 - 2} ${b.join(" ")}`;
  });
  const knot = along(i === 1 ? 0.62 : 0.3, mid);
  const fasteners = [0.025, 0.975].map((t) => along(t, mid));
  return (
    <g data-plank={`${wall}-${i}`}>
      <polygon points={pts(plankQuad(wall, z0, z1))} fill={WOOD[wall][i % 3]} />
      {/* soft vertical shading inside the board */}
      <polygon
        points={pts(plankQuad(wall, z0, z0 + (z1 - z0) * 0.35))}
        fill="#000"
        opacity={0.08}
      />
      <g stroke={WOOD.grain} strokeWidth={1} fill="none" opacity={0.45}>
        {grain.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {(front ? i !== 2 : i === 1) && (
        <ellipse cx={knot[0]} cy={knot[1]} rx={3.2} ry={1.8} fill={WOOD.knot} opacity={0.55} />
      )}
      {/* shadow seam under the board above, light chamfer on its top edge */}
      <polyline
        points={pts(plankQuad(wall, z1, z1).slice(0, 2))}
        stroke={i === 2 ? WOOD.bevel : WOOD.seam}
        strokeWidth={i === 2 ? 1.6 : 1.8}
        opacity={i === 2 ? 0.9 : 0.75}
      />
      {fasteners.map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r={1.9} fill={WOOD.screw} />
          <circle cx={x - 0.5} cy={y - 0.5} r={0.7} fill="#fff" opacity={0.35} />
        </g>
      ))}
    </g>
  );
}

function Post({ x, y, faces }: { x: number; y: number; faces: ("front" | "side")[] }) {
  const top = H + POST_RISE;
  const x0 = x - POST;
  const y0 = y - POST;
  return (
    <g data-post={`${x}-${y}`}>
      {faces.includes("front") && (
        <polygon
          points={pts([
            [x0, y, top],
            [x, y, top],
            [x, y, 0],
            [x0, y, 0],
          ])}
          fill="#C38548"
        />
      )}
      {faces.includes("side") && (
        <polygon
          points={pts([
            [x, y0, top],
            [x, y, top],
            [x, y, 0],
            [x, y0, 0],
          ])}
          fill="#8F5C2C"
        />
      )}
      <polygon
        points={pts([
          [x0, y0, top],
          [x, y0, top],
          [x, y, top],
          [x0, y, top],
        ])}
        fill="#E8B878"
        stroke="#7A4D25"
        strokeWidth={0.8}
      />
    </g>
  );
}

export function BedFrame() {
  const bands = plankBands();
  return (
    <g data-testid="bed-frame" pointerEvents="none">
      {(["front", "side"] as const).map((wall) => (
        <g key={wall} data-wall={wall}>
          {bands.map(([z0, z1], i) => (
            <Board key={i} wall={wall} i={i} z0={z0} z1={z1} />
          ))}
        </g>
      ))}
      {/* Rim cap: four mitred boards around the perimeter, lit per facing */}
      {(
        [
          ["back", [[0, 0], [L, 0], [L - T, T], [T, T]], "#D9A463"],
          ["left", [[0, 0], [T, T], [T, W - T], [0, W]], "#D09A5A"],
          ["side", [[L, 0], [L, W], [L - T, W - T], [L - T, T]], "#E2AF6E"],
          ["front", [[0, W], [T, W - T], [L - T, W - T], [L, W]], "#EBBB7A"],
        ] as const
      ).map(([k, q, fill]) => (
        <polygon
          key={k}
          data-rim={k}
          points={pts(q.map(([x, y]) => [x, y, H] as [number, number, number]))}
          fill={fill}
          stroke={WOOD.seam}
          strokeWidth={0.6}
          strokeOpacity={0.5}
        />
      ))}
      <polyline
        points={pts([
          [0, W, H],
          [L, W, H],
          [L, 0, H],
        ])}
        fill="none"
        stroke="#F3CC8F"
        strokeWidth={2}
      />
      <Post x={POST} y={W} faces={["front"]} />
      <Post x={L} y={POST} faces={["side"]} />
      <Post x={L} y={W} faces={["front", "side"]} />
    </g>
  );
}

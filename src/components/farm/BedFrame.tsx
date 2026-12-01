import {
  CORNER_POSTS,
  EDGES,
  FLOOR_HEIGHT,
  RIM_DEPTH,
  innerWallQuad,
  rimQuad,
  soilQuad,
  H,
  L,
  W,
  POST,
  POST_RISE,
  iso,
  plankBands,
  plankQuad,
  postBraceQuad,
  postBraceRivetPoints,
  postRearFaceQuad,
  pts,
  type PostBraceFace,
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
      <polygon
        points={pts(plankQuad(wall, z0, z1))}
        fill={front ? "url(#bed-board-front)" : "url(#bed-board-side)"}
      />
      {/* soft vertical shading inside the board */}
      <polygon
        points={pts(plankQuad(wall, z0, z0 + (z1 - z0) * 0.35))}
        fill="#000"
        opacity={0.08}
      />
      <polygon
        points={pts(plankQuad(wall, z1 - 1.1, z1))}
        fill="#FFF0D0"
        opacity={i === 2 ? 0.16 : 0.08}
      />
      <polyline
        points={pts(plankQuad(wall, z0, z0).slice(2, 4))}
        fill="none"
        stroke="#3E2819"
        strokeWidth={1.1}
        opacity={0.48}
      />
      <g stroke={WOOD.grain} strokeWidth={1} fill="none" opacity={0.48}>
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
          <circle cx={x} cy={y + 0.6} r={2.8} fill="#33271C" opacity={0.35} />
          <circle cx={x} cy={y} r={2.35} fill="#76614B" stroke="#3E3024" strokeWidth={0.45} />
          <circle cx={x - 0.45} cy={y - 0.45} r={1.15} fill="#C2AD8C" />
          <path
            d={`M${x - 0.65} ${y + 0.45} L${x + 0.55} ${y - 0.55}`}
            stroke="#594B3B"
            strokeWidth={0.55}
          />
        </g>
      ))}
    </g>
  );
}

type PostFace = "back" | "left" | "front" | "side";

const METAL = {
  face: "#625B50",
  edge: "#39352F",
  highlight: "#C8B99B",
  rivet: "#C0B18F",
  rivetShade: "#3F3931",
};

function PostBrace({ x, y, face }: { x: number; y: number; face: PostBraceFace }) {
  const quad = postBraceQuad(x, y, face);
  const rivets = postBraceRivetPoints(x, y, face);
  return (
    <g data-post-brace-face={face}>
      <polygon
        data-post-brace
        points={pts(quad)}
        fill={METAL.face}
        stroke={METAL.edge}
        strokeWidth={0.8}
        strokeLinejoin="round"
      />
      <polyline
        points={pts([quad[0]!, quad[1]!])}
        fill="none"
        stroke={METAL.highlight}
        strokeWidth={0.9}
        opacity={0.8}
      />
      {rivets.map(([wx, wy, wz], index) => {
        const [cx, cy] = iso(wx, wy, wz ?? 0);
        return (
          <g key={index} data-brace-rivet>
            <circle cx={cx} cy={cy + 0.6} r={1.7} fill={METAL.rivetShade} opacity={0.55} />
            <circle
              cx={cx}
              cy={cy}
              r={1.35}
              fill={METAL.rivet}
              stroke={METAL.edge}
              strokeWidth={0.45}
            />
            <path
              d={`M${cx - 0.55} ${cy + 0.35} L${cx + 0.45} ${cy - 0.4}`}
              stroke={METAL.rivetShade}
              strokeWidth={0.5}
              strokeLinecap="round"
            />
          </g>
        );
      })}
    </g>
  );
}

function Post({
  x,
  y,
  faces,
  upperOnly = false,
}: {
  x: number;
  y: number;
  faces: readonly PostFace[];
  upperOnly?: boolean;
}) {
  const top = H + POST_RISE;
  const x0 = x - POST;
  const y0 = y - POST;
  return (
    <g data-post={`${x}-${y}`}>
      {faces.includes("back") && (
        <polygon
          data-post-face="back"
          points={pts(postRearFaceQuad(x, y, "back", upperOnly ? H : 0))}
          fill={upperOnly ? "var(--bed-edge)" : "url(#bed-post-back)"}
        />
      )}
      {faces.includes("left") && (
        <polygon
          data-post-face="left"
          points={pts(postRearFaceQuad(x, y, "left", upperOnly ? H : 0))}
          fill={upperOnly ? "var(--bed-lining-left)" : "url(#bed-post-left)"}
        />
      )}
      {!upperOnly && faces.includes("front") && (
        <polygon
          data-post-face="front"
          points={pts([
            [x0, y, top],
            [x, y, top],
            [x, y, 0],
            [x0, y, 0],
          ])}
          fill="url(#bed-post-front)"
        />
      )}
      {!upperOnly && faces.includes("side") && (
        <polygon
          data-post-face="side"
          points={pts([
            [x, y0, top],
            [x, y, top],
            [x, y, 0],
            [x, y0, 0],
          ])}
          fill="url(#bed-post-side)"
        />
      )}
      {upperOnly && (
        <polyline
          points={pts([
            [x0, y0, H],
            [x0, y0, top],
          ])}
          fill="none"
          stroke="var(--bed-seam)"
          strokeWidth={0.75}
          opacity={0.65}
        />
      )}
      <polygon
        data-post-cap
        points={pts([
          [x0, y0, top],
          [x, y0, top],
          [x, y, top],
          [x0, y, top],
        ])}
        fill="#E8B878"
        stroke="#7A4D25"
        strokeWidth={0.9}
      />
      <polyline
        points={pts([
          [x0 + POST * 0.18, y0 + POST * 0.2, top],
          [x + POST * 0.72, y0 + POST * 0.2, top],
        ])}
        fill="none"
        stroke="#F7D7A5"
        strokeWidth={0.7}
        opacity={0.55}
      />
      {!upperOnly &&
        (["front", "side"] as const)
          .filter((face) => faces.includes(face))
          .map((face) => <PostBrace key={face} x={x} y={y} face={face} />)}
    </g>
  );
}

function Rim({ edge }: { edge: "back" | "left" | "side" | "front" }) {
  const q = rimQuad(edge);
  const a = q[0],
    b = q[1],
    c = q[2],
    d = q[3];
  if (!a || !b || !c || !d) return null;
  const mix = (p: typeof a, r: typeof a, t: number): typeof a => [
    p[0] + (r[0] - p[0]) * t,
    p[1] + (r[1] - p[1]) * t,
    H,
  ];
  const fill = {
    back: "var(--bed-cap-back)",
    left: "var(--bed-cap-left)",
    side: "var(--bed-cap-side)",
    front: "var(--bed-cap-front)",
  }[edge];
  return (
    <g data-rim={edge}>
      <polygon
        points={pts([a, b, [b[0], b[1], H - RIM_DEPTH], [a[0], a[1], H - RIM_DEPTH]])}
        fill="var(--bed-edge)"
      />
      <polygon points={pts(q)} fill={fill} stroke="var(--bed-seam)" strokeWidth={0.6} />
      <polyline
        points={pts([mix(a, d, 0.16), mix(b, c, 0.16)])}
        fill="none"
        stroke="var(--bed-bevel)"
        strokeWidth={1.2}
      />
      {[0.4, 0.67].map((t) => (
        <polyline
          key={t}
          points={pts([
            mix(mix(a, d, t), mix(b, c, t), 0.12),
            mix(mix(a, d, t), mix(b, c, t), 0.84),
          ])}
          fill="none"
          stroke="var(--bed-grain)"
          strokeWidth={0.65}
          opacity={0.4}
        />
      ))}
      <polyline
        points={pts([a, b])}
        fill="none"
        stroke="#F5D09A"
        strokeWidth={0.8}
        opacity={0.72}
      />
      <polyline points={pts([d, c])} fill="none" stroke="var(--bed-seam)" strokeWidth={1.35} />
    </g>
  );
}

/** Separate paint layers let the soil naturally cover the lower inside lining. */
export function BedFrame({
  layer = "all",
}: {
  layer?: "rear" | "rear-overlay" | "interior" | "front" | "far-post-overlay" | "all";
}) {
  const bands = plankBands();
  const rear = layer === "rear" || layer === "all";
  const rearStructure = rear || layer === "rear-overlay";
  const interior = layer === "interior" || layer === "all";
  const front = layer === "front" || layer === "all";
  const farPostOverlay = layer === "far-post-overlay" || layer === "all";

  return (
    <g data-testid="bed-frame" data-layer={layer} pointerEvents="none">
      {rear && <polygon points={pts(soilQuad(-0.1, FLOOR_HEIGHT))} fill="var(--bed-seam)" />}
      {rearStructure && (
        <>
          {rear && CORNER_POSTS.slice(0, 1).map((p) => <Post key={`${p.x}-${p.y}`} {...p} />)}
          {EDGES.filter((e) => e === "back" || e === "left").map((edge) => (
            <polygon
              key={edge}
              data-inner-wall={edge}
              points={pts(innerWallQuad(edge))}
              fill={edge === "back" ? "var(--bed-lining-back)" : "var(--bed-lining-left)"}
            />
          ))}
          {(["back", "left"] as const).map((edge) => (
            <Rim key={edge} edge={edge} />
          ))}
        </>
      )}

      {interior && (
        <>
          {(["front", "side"] as const).map((edge) => (
            <polygon
              key={edge}
              data-inner-wall={edge}
              points={pts(innerWallQuad(edge))}
              fill={edge === "front" ? "var(--bed-lining-front)" : "var(--bed-lining-side)"}
            />
          ))}
        </>
      )}

      {front && (
        <>
          {(["front", "side"] as const).map((wall) => (
            <g key={wall} data-wall={wall}>
              <polygon points={pts(plankQuad(wall, 0, H))} fill={WOOD.seam} opacity={0.96} />
              {bands.map(([z0, z1], i) => (
                <Board key={i} wall={wall} i={i} z0={z0} z1={z1} />
              ))}
            </g>
          ))}
          {(["side", "front"] as const).map((edge) => (
            <Rim key={edge} edge={edge} />
          ))}
          {CORNER_POSTS.slice(1).map((p) => (
            <Post key={`${p.x}-${p.y}`} {...p} />
          ))}
        </>
      )}
      {/* Only the short reveal above H and its cap are redrawn; the full body stays behind the walls. */}
      {farPostOverlay &&
        CORNER_POSTS.slice(0, 1).map((p) => <Post key={`${p.x}-${p.y}`} {...p} upperOnly />)}
    </g>
  );
}

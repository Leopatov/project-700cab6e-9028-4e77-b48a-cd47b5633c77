import {
  useEffect,
  useMemo,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { moistureBand, stageIndex, isGrowing, type GameState } from "@/game/logic";
import type { Fx } from "@/game/store";
import { Plant, Radish as RadishIcon, Carrot } from "./Plant";
import { FarmEnvironment } from "./FarmEnvironment";
import { BedFrame } from "./BedFrame";
import {
  DECOR_INSET,
  SOIL_GAP,
  SOIL_HEIGHT,
  SOIL_JOIN_OVERLAP,
  WEED_SAFE_INSET,
  L,
  T,
  W,
  iso,
  pts,
  soilQuad,
} from "./bed-geometry";

// Isometric projection (~35° view). Bed spans x:0..L, y:0..W in world units.
const INSET = DECOR_INSET; // soil decor inset: keeps furrow ends off the inner walls
const HS = SOIL_HEIGHT; // soil level

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Keep mature foliage away from the inner timber walls while retaining all 18 planting cells.
const ROWS = [0.95, 1.5, 2.05];
const COLS = Array.from({ length: 6 }, (_, i) => 1.1 + i * 0.84);

const SOIL = {
  compact: { base: "#8C6744", light: "#A47D57", dark: "#6E4E33" },
  dry: { base: "#8A5D3B", light: "#A5774F", dark: "#6A4429" },
  normal: { base: "#66402A", light: "#7E5236", dark: "#4A2C1B" },
  wet: { base: "#4B2D1C", light: "#5E3B26", dark: "#331E12" },
};

// Low-frequency irregularity keeps each shallow channel continuous at phone scale.
// Offset from the planting row leaves the seed pockets and root contacts untouched.
function furrowEdge(row: number, offset: number, reverse = false) {
  const x0 = T + SOIL_GAP + INSET + 0.15;
  const x1 = L - x0;
  const samples = [0, 0.24, 0.53, 0.78, 1].map((t, i) => {
    const wobble = [0, 0.018, -0.012, 0.014, 0][i] ?? 0;
    return iso(x0 + (x1 - x0) * t, row + 0.24 + offset + wobble, HS);
  });
  if (reverse) samples.reverse();
  return samples.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join(" ");
}

function furrowRibbon(row: number, upper: number, lower: number) {
  return `${furrowEdge(row, upper)} ${furrowEdge(row, lower, true).replace(/^M/, "L")} Z`;
}

/** Minimum continuous stroke length (SVG units) that counts as watering. */
export const MIN_WATER_STROKE = 120;
const VB = { x: -85, y: -155, w: 970, h: 825 };

export interface WateringMode {
  /** Called exactly once after a continuous stroke of at least MIN_WATER_STROKE. */
  onStroke: () => void;
  /** Called when a gesture ended too short (tap or tiny move). */
  onShort: () => void;
}

export function GardenScene({
  state,
  fx,
  watering = null,
}: {
  state: GameState;
  fx: Fx | null;
  watering?: WateringMode | null;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const trailShadowRef = useRef<SVGPolylineElement>(null);
  const trailHighlightRef = useRef<SVGPolylineElement>(null);
  const stroke = useRef<{
    id: number;
    len: number;
    last: [number, number];
    points: [number, number][];
  } | null>(null);

  // Leaving watering mode mid-gesture must release capture and reset the stroke,
  // otherwise the next watering session can remain locked behind a stale pointer.
  useEffect(() => {
    if (watering || !stroke.current) return;

    const activeStroke = stroke.current;
    stroke.current = null;
    trailShadowRef.current?.setAttribute("points", "");
    trailHighlightRef.current?.setAttribute("points", "");

    const surface = svgRef.current?.parentElement as HTMLDivElement | null;
    if (surface?.hasPointerCapture?.(activeStroke.id)) {
      surface.releasePointerCapture?.(activeStroke.id);
    }
  }, [watering]);

  const toSvg = (e: ReactPointerEvent): [number, number] => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r || !r.width || !r.height) return [e.clientX, e.clientY];
    // preserveAspectRatio "meet": uniform scale, centred.
    const k = Math.min(r.width / VB.w, r.height / VB.h);
    const ox = (r.width - VB.w * k) / 2;
    const oy = (r.height - VB.h * k) / 2;
    return [VB.x + (e.clientX - r.left - ox) / k, VB.y + (e.clientY - r.top - oy) / k];
  };
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!watering || stroke.current) return;
    // Start only on the soil hit area, then capture the gesture on the HTML wrapper.
    // This keeps pointermove/up delivery stable when a touch leaves the polygon.
    const target = e.target as Element | null;
    if (!target?.closest(".water-zone")) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const p = toSvg(e);
    stroke.current = { id: e.pointerId, len: 0, last: p, points: [p] };
    trailShadowRef.current?.setAttribute("points", "");
    trailHighlightRef.current?.setAttribute("points", "");
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const st = stroke.current;
    if (!st || st.id !== e.pointerId) return;
    const p = toSvg(e);
    st.len += Math.hypot(p[0] - st.last[0], p[1] - st.last[1]);
    st.last = p;
    st.points.push(p);
    if (st.points.length > 80) st.points.shift();

    // The trail is a high-frequency visual detail. Update only its SVG nodes instead
    // of putting pointer coordinates in React state and re-rendering the whole farm.
    const points = st.points.map(([x, y]) => `${x},${y}`).join(" ");
    trailShadowRef.current?.setAttribute("points", points);
    trailHighlightRef.current?.setAttribute("points", points);
  };
  const finish = (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const st = stroke.current;
    if (!st || st.id !== e.pointerId) return;
    stroke.current = null;
    trailShadowRef.current?.setAttribute("points", "");
    trailHighlightRef.current?.setAttribute("points", "");
    if (e.currentTarget.hasPointerCapture?.(e.pointerId))
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    if (cancelled || !watering) return;
    // Include the final segment from the last pointermove to the pointerup point.
    const end = toSvg(e);
    const len = st.len + Math.hypot(end[0] - st.last[0], end[1] - st.last[1]);
    if (len >= MIN_WATER_STROKE) watering.onStroke();
    else watering.onShort();
  };

  // Keyboard activation is the accessible equivalent of a completed drag gesture.
  const onWaterKeyDown = (e: ReactKeyboardEvent<SVGPolygonElement>) => {
    if (!watering || stroke.current || e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    watering.onStroke();
  };

  const Radish = state.crop === "carrot" ? Carrot : RadishIcon;
  const band = moistureBand(state.moisture, state.crop);
  const idx = stageIndex(state.stage);
  const growing = isGrowing(state.stage);
  const prepared = idx >= stageIndex("loosened");
  const composted = idx >= stageIndex("composted") && state.stage !== "harvested";
  const soil =
    state.stage === "overgrown" || state.stage === "cleared"
      ? SOIL.compact
      : band === "dry" || band === "low"
        ? SOIL.dry
        : band === "good"
          ? SOIL.normal
          : SOIL.wet;

  const deco = useMemo(() => {
    const r = rng(7);
    const inSoil = () =>
      [
        T + SOIL_GAP + INSET + r() * (L - 2 * (T + SOIL_GAP + INSET)),
        T + SOIL_GAP + INSET + r() * (W - 2 * (T + SOIL_GAP + INSET)),
      ] as const;
    // Weed crowns sit farther from the inner wall; their leaves are also clipped to this safe inset.
    const inWeedZone = () => {
      const d = T + SOIL_GAP + INSET + WEED_SAFE_INSET;
      return [d + r() * (L - 2 * d), d + r() * (W - 2 * d)] as const;
    };
    return {
      clods: Array.from({ length: 70 }, () => ({ p: inSoil(), s: 1.5 + r() * 3.2, k: r() })),
      specks: Array.from({ length: 110 }, () => ({ p: inSoil(), s: 0.8 + r() * 1.8, k: r() })),
      weeds: Array.from({ length: 13 }, () => ({ p: inWeedZone(), s: 0.7 + r() * 0.6, k: r() })),
      grass: Array.from({ length: 90 }, () => ({ x: 20 + r() * 760, y: 90 + r() * 430, k: r() })),
      drops: Array.from({ length: 22 }, () => ({ p: inSoil(), d: r() * 0.5 })),
    };
  }, []);

  const plants = useMemo(
    () => ROWS.flatMap((y) => COLS.map((x) => ({ x, y }))).sort((a, b) => a.x + a.y - (b.x + b.y)),
    [],
  );

  const soilPoly = pts(soilQuad());
  // Match soil details to their actual world-space sample inset.
  const soilInsetPoly = pts(soilQuad(SOIL_GAP + INSET + SOIL_JOIN_OVERLAP));
  // Weed stems/leaves are kept farther inside the bed than soil crumbs and furrows.
  const weedClipPoly = pts(soilQuad(SOIL_GAP + INSET + SOIL_JOIN_OVERLAP + WEED_SAFE_INSET));
  // Keep mature foliage un-clipped; use a compact canopy scale and inset planting grid to clear the timber.
  const fxKey = fx?.key;
  const canPouring = fx?.type === "water" && (fx.water?.method ?? "can") === "can";

  return (
    <div
      className="w-full"
      style={watering ? { touchAction: "none" } : undefined}
      onPointerDown={watering ? onDown : undefined}
      onPointerMove={watering ? onMove : undefined}
      onPointerUp={watering ? (e) => finish(e, false) : undefined}
      onPointerCancel={watering ? (e) => finish(e, true) : undefined}
      onLostPointerCapture={watering ? (e) => finish(e, true) : undefined}
    >
      <svg
        ref={svgRef}
        viewBox="-85 -155 970 825"
        className="h-auto w-full"
        role={watering ? "group" : "img"}
        aria-label={
          watering
            ? "Игровая сцена. Для полива проведите по грядке или сфокусируйте её и нажмите Enter или Пробел."
            : `Ферма: домик, сарай, загон с овцами, пруд с мостиком, сад и три грядки. Основная культура — ${state.crop === "carrot" ? "морковь" : "редис"}. Стадия: ${state.stage}${state.stage === "composted" ? ". На грядке отмечено 18 посадочных мест, она готова к посеву." : ""}`
        }
      >
        <title>Ферма на ладони — изометрический сад</title>
        <defs>
          <radialGradient id="ground" cx="45%" cy="45%" r="65%">
            <stop offset="0%" stopColor="#A9C278" />
            <stop offset="60%" stopColor="#8EAE62" />
            <stop offset="100%" stopColor="#6F9150" />
          </radialGradient>
          <linearGradient id="oakFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D49A57" />
            <stop offset="100%" stopColor="#A86F38" />
          </linearGradient>
          <linearGradient id="oakSide" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B57B40" />
            <stop offset="100%" stopColor="#8A5A2B" />
          </linearGradient>
          <linearGradient id="bed-board-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E1B477" />
            <stop offset="28%" stopColor="#D09A5A" />
            <stop offset="100%" stopColor="#A96D38" />
          </linearGradient>
          <linearGradient id="bed-board-side" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C58A4E" />
            <stop offset="100%" stopColor="#80502B" />
          </linearGradient>
          <linearGradient id="bed-post-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DFAE70" />
            <stop offset="100%" stopColor="#A86C37" />
          </linearGradient>
          <linearGradient id="bed-post-side" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B98249" />
            <stop offset="100%" stopColor="#754722" />
          </linearGradient>
          <linearGradient id="bed-post-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D2A06A" />
            <stop offset="100%" stopColor="#986338" />
          </linearGradient>
          <linearGradient id="bed-post-left" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B98049" />
            <stop offset="100%" stopColor="#754923" />
          </linearGradient>
          <linearGradient id="leafShine" x1="0" y1="1" x2="0.4" y2="0">
            <stop offset="0%" stopColor="#000" stopOpacity="0.25" />
            <stop offset="70%" stopColor="#fff" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#FFF6C8" stopOpacity="0.45" />
          </linearGradient>
          <radialGradient id="sun" cx="15%" cy="0%" r="80%">
            <stop offset="0%" stopColor="#FFF1B8" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFF1B8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="soilShade" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#000" stopOpacity="0.35" />
            <stop offset="18%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0.06" />
          </linearGradient>
          {ROWS.map((row, i) => {
            const [cx, cy] = iso(L / 2, row + 0.24, HS);
            return (
              <linearGradient
                key={row}
                id={`furrow-depth-${i}`}
                gradientUnits="userSpaceOnUse"
                x1={cx + 2.7}
                y1={cy - 5.2}
                x2={cx - 2.7}
                y2={cy + 5.2}
              >
                <stop offset="0%" stopColor={soil.dark} stopOpacity={0} />
                <stop offset="38%" stopColor={soil.dark} stopOpacity={0.52} />
                <stop offset="65%" stopColor={soil.dark} stopOpacity={0.68} />
                <stop offset="100%" stopColor={soil.dark} stopOpacity={0} />
              </linearGradient>
            );
          })}
          {ROWS.map((row, i) => {
            const [cx, cy] = iso(L / 2, row + 0.0975, HS);
            return (
              <linearGradient
                key={row}
                id={`furrow-ridge-${i}`}
                gradientUnits="userSpaceOnUse"
                x1={cx + 0.85}
                y1={cy - 1.65}
                x2={cx - 0.85}
                y2={cy + 1.65}
              >
                <stop offset="0%" stopColor={soil.light} stopOpacity={0} />
                <stop offset="50%" stopColor={soil.light} stopOpacity={0.65} />
                <stop offset="100%" stopColor={soil.light} stopOpacity={0} />
              </linearGradient>
            );
          })}
          <filter id="blur6">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <filter id="blur2">
            <feGaussianBlur stdDeviation="2" />
          </filter>
          <clipPath id="soilClip">
            <polygon points={soilPoly} />
          </clipPath>
          <clipPath id="soilInset">
            <polygon points={soilInsetPoly} />
          </clipPath>
          <clipPath id="weedClip">
            <polygon points={weedClipPoly} />
          </clipPath>
        </defs>

        {/* Ground & environment */}
        <rect x={-85} y={-155} width={970} height={825} fill="url(#ground)" />
        {deco.grass.map((g, i) => (
          <path
            key={i}
            d={`M${g.x} ${g.y} l${-2 + g.k * 2} -7 M${g.x + 3} ${g.y} l${1 + g.k} -9 M${g.x + 6} ${g.y} l2 -6`}
            stroke={g.k > 0.5 ? "#6B8F45" : "#A3BF6C"}
            strokeWidth={1.4}
            strokeLinecap="round"
            opacity={0.75}
          />
        ))}
        <FarmEnvironment layer="background" />
        {/* Stone */}
        <g transform="translate(128 330)">
          <ellipse
            cx={0}
            cy={14}
            rx={34}
            ry={10}
            fill="#3E4A2A"
            opacity={0.3}
            filter="url(#blur2)"
          />
          <path
            d="M-30 10 C -32 -10, -8 -20, 10 -16 C 30 -12, 34 4, 28 12 C 10 20, -20 20, -30 10 Z"
            fill="#B8B3A3"
          />
          <path
            d="M-22 -2 C -14 -14, 4 -16, 16 -10"
            stroke="#D9D5C7"
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
          />
        </g>
        {/* Crate with radish tops */}
        <g transform="translate(640 150)">
          <ellipse
            cx={8}
            cy={42}
            rx={50}
            ry={12}
            fill="#2F3B1E"
            opacity={0.3}
            filter="url(#blur2)"
          />
          <polygon points="-38,0 20,-14 56,6 -2,22" fill="#C9935A" />
          <polygon points="-38,0 -2,22 -2,48 -38,26" fill="#B07A43" />
          <polygon points="-2,22 56,6 56,32 -2,48" fill="#93602F" />
          <path d="M-38 13 L-2 35 L56 19" stroke="#7A4D25" strokeWidth={1.5} fill="none" />
          {state.harvested > 0 && (
            <g transform="translate(8 6)">
              <g transform="translate(-14 2) scale(0.8)">
                <Radish size={8} />
              </g>
              <g transform="translate(6 -2) scale(0.8)">
                <Radish size={8} />
              </g>
              <g transform="translate(22 6) scale(0.8)">
                <Radish size={8} />
              </g>
            </g>
          )}
        </g>
        {/* Gloves */}
        <g transform="translate(120 230) rotate(-18)">
          <path
            d="M0 0 C -6 -14, 4 -24, 14 -20 L 26 -26 C 30 -24, 28 -18, 24 -16 L 30 -6 C 26 4, 10 8, 0 0 Z"
            fill="#E08A5A"
          />
          <path d="M0 0 C 6 6, 18 6, 30 -6" stroke="#B9653B" strokeWidth={3} fill="none" />
        </g>

        {/* Bed drop shadow */}
        <polygon
          data-testid="bed-drop-shadow"
          points={pts([
            [0.2, 0.3],
            [L + 0.45, 0.3],
            [L + 0.45, W + 0.45],
            [0.2, W + 0.45],
          ])}
          fill="#26331A"
          opacity={0.24}
          filter="url(#blur6)"
        />
        {/* Tight contact occlusion directly under the two camera-facing base edges. */}
        <g data-testid="bed-ground-contact" pointerEvents="none">
          <polyline
            points={pts([
              [0.08, W + 0.055, -0.15],
              [L - 0.08, W + 0.055, -0.15],
            ])}
            fill="none"
            stroke="#26331A"
            strokeWidth={8}
            strokeLinecap="round"
            opacity={0.24}
            filter="url(#blur2)"
          />
          <polyline
            points={pts([
              [L + 0.055, 0.08, -0.15],
              [L + 0.055, W - 0.08, -0.15],
            ])}
            fill="none"
            stroke="#26331A"
            strokeWidth={8}
            strokeLinecap="round"
            opacity={0.24}
            filter="url(#blur2)"
          />
          <polyline
            points={pts([
              [0.08, W + 0.015, 0],
              [L - 0.08, W + 0.015, 0],
            ])}
            fill="none"
            stroke="#3B2A1B"
            strokeWidth={2.3}
            strokeLinecap="round"
            opacity={0.22}
          />
          <polyline
            points={pts([
              [L + 0.015, 0.08, 0],
              [L + 0.015, W - 0.08, 0],
            ])}
            fill="none"
            stroke="#3B2A1B"
            strokeWidth={2.3}
            strokeLinecap="round"
            opacity={0.22}
          />
        </g>

        {/* Contact grass at the outer base, drawn before the box so it never covers it */}
        <g data-testid="bed-base-grass" pointerEvents="none">
          {Array.from({ length: 16 }, (_, i) => {
            const onFront = i < 11;
            const [gx, gy] = onFront
              ? iso(0.3 + i * 0.58, W + 0.06, 0)
              : iso(L + 0.06, 0.3 + (i - 11) * 0.6, 0);
            return (
              <path
                key={i}
                d={`M${gx - 5} ${gy + 2} l-3 -8 M${gx} ${gy + 3} l1 -11 M${gx + 5} ${gy + 2} l4 -7`}
                stroke={i % 2 ? "#5E8240" : "#86A85A"}
                strokeWidth={1.6}
                strokeLinecap="round"
              />
            );
          })}
        </g>
        <BedFrame layer="rear" />
        <BedFrame layer="interior" />

        {/* Soil */}
        <polygon
          data-testid="bed-soil-surface"
          points={soilPoly}
          fill={soil.base}
          style={{ transition: "fill .8s ease" }}
        />
        <g clipPath="url(#soilInset)">
          {/* clods / crumbs */}
          {deco.clods
            .slice(0, state.stage === "overgrown" || state.stage === "cleared" ? 26 : 70)
            .map((c, i) => {
              const [x, y] = iso(c.p[0], c.p[1], HS);
              const s = prepared ? c.s : c.s * 1.4;
              return (
                <g key={i}>
                  <ellipse cx={x + 1} cy={y + 1} rx={s} ry={s * 0.6} fill={soil.dark} />
                  <ellipse
                    cx={x}
                    cy={y}
                    rx={s}
                    ry={s * 0.62}
                    fill={c.k > 0.5 ? soil.light : soil.base}
                  />
                  <ellipse
                    cx={x - s * 0.3}
                    cy={y - s * 0.25}
                    rx={s * 0.4}
                    ry={s * 0.2}
                    fill="#fff"
                    opacity={0.12}
                  />
                </g>
              );
            })}
          {/* furrows */}
          {prepared &&
            ROWS.map((row, i) => (
              <g
                key={row}
                data-testid="soil-furrow"
                data-world-row={row}
                data-moisture-band={band}
                clipPath="url(#soilInset)"
                pointerEvents="none"
                opacity={
                  band === "dry" || band === "low"
                    ? 0.85
                    : band === "wet" || band === "over"
                      ? 0.92
                      : 1
                }
              >
                <path
                  data-furrow-layer="depression"
                  d={furrowRibbon(row, -0.12, 0.12)}
                  fill={`url(#furrow-depth-${i})`}
                />
                <path
                  data-furrow-layer="contact"
                  d={furrowEdge(row, 0.035)}
                  fill="none"
                  stroke={soil.dark}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.32}
                />
                <path
                  data-furrow-layer="ridge"
                  d={furrowRibbon(row, -0.18, -0.105)}
                  fill={`url(#furrow-ridge-${i})`}
                />
                <g data-furrow-layer="clods">
                  {[1.52, 3.18, 4.92].map((x, j) => {
                    const [cx, cy] = iso(x + i * 0.07, row + (j === 1 ? 0.39 : 0.065), HS);
                    return (
                      <g key={x}>
                        <ellipse
                          cx={cx + 0.7}
                          cy={cy + 0.8}
                          rx={2.7 + j * 0.35}
                          ry={1.6}
                          fill={soil.dark}
                          opacity={0.28}
                        />
                        <path
                          d={`M${cx - 3} ${cy} q0.6 -2.5 3 -2 q2.5 0.4 3.1 2 q-3 1.7 -6.1 0 Z`}
                          fill={soil.light}
                          opacity={0.6}
                        />
                      </g>
                    );
                  })}
                </g>
              </g>
            ))}
          {/* a few pebbles */}
          {deco.clods.slice(0, 9).map((c, i) => {
            const [x, y] = iso(
              ((c.p[1] * 2.1) % (L - 0.8)) + 0.4,
              ((c.p[0] * 0.9) % (W - 0.8)) + 0.4,
              HS + 1,
            );
            return (
              <g key={`pb${i}`} data-pebble>
                <ellipse cx={x + 1} cy={y + 1.2} rx={3.4} ry={2} fill="#000" opacity={0.25} />
                <ellipse cx={x} cy={y} rx={3.2} ry={2.1} fill={i % 3 ? "#A39A8C" : "#BDB4A4"} />
                <ellipse cx={x - 1} cy={y - 0.7} rx={1.2} ry={0.6} fill="#fff" opacity={0.4} />
              </g>
            );
          })}
          {/* compost specks */}
          {composted &&
            deco.specks.map((c, i) => {
              const [x, y] = iso(c.p[0], c.p[1], HS + 2);
              return c.k > 0.85 ? (
                <path
                  key={i}
                  d={`M${x - 3} ${y} l6 -1.5`}
                  stroke="#C9A55C"
                  strokeWidth={1.1}
                  opacity={0.8}
                />
              ) : (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={c.s}
                  fill={c.k > 0.4 ? "#24150C" : "#3B2A16"}
                  opacity={growing ? 0.55 : 0.9}
                />
              );
            })}
          {/* wet sheen / puddles */}
          {(band === "wet" || band === "over") && growing && (
            <g opacity={band === "over" ? 0.7 : 0.35}>
              <ellipse
                cx={iso(2, 1.9, HS)[0]}
                cy={iso(2, 1.9, HS)[1]}
                rx={46}
                ry={14}
                fill="#9FC3D6"
                opacity={0.5}
              />
              <ellipse
                cx={iso(4.6, 1.1, HS)[0]}
                cy={iso(4.6, 1.1, HS)[1]}
                rx={34}
                ry={10}
                fill="#9FC3D6"
                opacity={0.45}
              />
            </g>
          )}
          {/* dry cracks */}
          {band === "dry" && growing && (
            <g stroke="var(--farm-soil-light)" strokeWidth={1.2} fill="none" opacity={0.8}>
              {(
                [
                  [1.2, 1.1],
                  [3.1, 1.9],
                  [5, 0.9],
                  [2.3, 2.5],
                ] as [number, number][]
              ).map(([x, y], i) => {
                const [px, py] = iso(x, y, HS);
                return <path key={i} d={`M${px} ${py} l12 3 l6 -4 M${px + 12} ${py + 3} l2 7`} />;
              })}
            </g>
          )}
        </g>

        {/* Soil shade gradient spans the full soil outline. */}
        <g clipPath="url(#soilClip)">
          <polygon points={soilPoly} fill="url(#soilShade)" />
        </g>

        {/* Empty seed pockets appear only after composting, when sowing is the next valid action. */}
        {state.stage === "composted" && (
          <g
            data-testid="planting-cell-markers"
            data-cell-count={plants.length}
            clipPath="url(#soilInset)"
            pointerEvents="none"
            aria-hidden="true"
          >
            {plants.map((p, i) => {
              const [x, y] = iso(p.x, p.y, HS + 3);
              return (
                <g
                  key={`planting-cell-${i}`}
                  data-testid="planting-cell-marker"
                  data-world-x={p.x}
                  data-world-y={p.y}
                  transform={`translate(${x} ${y}) rotate(27)`}
                >
                  <ellipse cy={1.1} rx={7.2} ry={3.3} fill={soil.dark} opacity={0.48} />
                  <ellipse cy={-0.15} rx={5.3} ry={2.3} fill={soil.light} opacity={0.58} />
                  <ellipse cy={0.55} rx={2.8} ry={1.2} fill={soil.dark} opacity={0.55} />
                </g>
              );
            })}
          </g>
        )}

        {/* Harvest holes */}
        {state.stage === "harvested" && (
          <g clipPath="url(#soilInset)">
            {plants.map((p, i) => {
              const [x, y] = iso(p.x, p.y, HS + 2);
              return <ellipse key={i} cx={x} cy={y} rx={6} ry={3} fill="#2A180E" opacity={0.7} />;
            })}
          </g>
        )}

        {/* Plant roots sit on the soil; foliage must rise freely above the wooden rim. */}
        {growing && (
          <g data-testid="plant-canopies">
            {plants.map((p, i) => {
              const [x, y] = iso(p.x, p.y, HS + 4);
              // Smaller canopies near the timber; fuller plants toward the bed centre.
              // A tiny deterministic variation keeps the planting from looking cloned.
              const xRoom = 1 - Math.abs(p.x - 3.2) / 2.1;
              const rowRoom = p.y === 1.5 ? 1 : 0;
              const naturalVariation = [0, -0.012, 0.014, -0.006, 0.008][i % 5] ?? 0;
              const sc = 0.8 + xRoom * 0.12 + rowRoom * 0.025 + naturalVariation;
              return (
                <g
                  key={`${state.stage}-${i}`}
                  data-plant-cell
                  data-world-x={p.x}
                  data-world-y={p.y}
                  data-plant-scale={sc}
                  transform={`translate(${x} ${y}) scale(${sc})`}
                >
                  <g className="rise-in">
                    <Plant
                      crop={state.crop}
                      stage={state.stage}
                      band={band}
                      health={state.health}
                    />
                  </g>
                </g>
              );
            })}
          </g>
        )}

        {/* Weeds */}
        <g
          className={`weeds-layer ${state.weeds ? "" : "weeds-gone"}`}
          clipPath="url(#weedClip)"
          aria-hidden
        >
          {deco.weeds.map((w, i) => {
            const [x, y] = iso(w.p[0], w.p[1], HS + 2);
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${w.s})`}>
                <ellipse cx={0} cy={1} rx={14} ry={5} fill="#1C120A" opacity={0.25} />
                {[-50, -25, -5, 15, 40, 60].map((a, j) => (
                  <path
                    key={j}
                    d="M0 0 C 2 -8, 1 -16, -1 -24"
                    transform={`rotate(${a + w.k * 10})`}
                    stroke={j % 2 ? "#7FA34B" : "#5D8236"}
                    strokeWidth={3}
                    strokeLinecap="round"
                    fill="none"
                  />
                ))}
                {w.k > 0.55 && (
                  <g transform="translate(4 -22)">
                    <circle r={4} fill="#F2C94C" />
                    <circle r={1.6} fill="#D99A2B" />
                  </g>
                )}
                {w.k < 0.3 && (
                  <path
                    d="M-6 -4 C -14 -10, -16 -18, -10 -20 C -6 -14, -4 -10, -6 -4 Z"
                    fill="#6E9440"
                  />
                )}
              </g>
            );
          })}
        </g>

        {/* The far inside walls and back rim are the final occluder for any foliage near that edge. */}
        <BedFrame layer="rear-overlay" />
        <BedFrame layer="front" />
        <BedFrame layer="far-post-overlay" />

        {/* Watering can (decor, front right) */}
        <g transform="translate(700 400)" data-testid="watering-can">
          <g
            className={canPouring ? "watering-can-pouring" : undefined}
            data-testid="watering-can-tilt"
          >
            <WateringCan />
          </g>
        </g>

        {/* Mature harvest pile */}
        {state.stage === "harvested" && (
          <g transform="translate(560 470)">
            {[
              [-20, 0],
              [0, -4],
              [18, 2],
              [-6, 8],
              [12, 10],
            ].map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y}) rotate(${i * 30 - 50})`}>
                <Radish size={10} />
              </g>
            ))}
          </g>
        )}

        {/* Action FX */}
        {fx && (
          <g key={fxKey} pointerEvents="none">
            {fx.type === "water" && (
              <WaterFx
                liters={fx.water?.liters ?? 4}
                method={fx.water?.method ?? "can"}
                drops={deco.drops}
              />
            )}
            {(fx.type === "compost" || fx.type === "sow") &&
              deco.specks.slice(0, fx.type === "sow" ? 18 : 40).map((c, i) => {
                const p = fx.type === "sow" ? plants[i % plants.length] : { x: c.p[0], y: c.p[1] };
                if (!p) return null;
                const [x, y] = iso(p.x, p.y, HS + 4);
                return (
                  <circle
                    key={i}
                    className="fx-fall"
                    style={{ animationDelay: `${(i % 9) * 0.06}s` }}
                    cx={x}
                    cy={y}
                    r={fx.type === "sow" ? 2.4 : c.s + 0.8}
                    fill={fx.type === "sow" ? "#D9B47E" : "#2A1A0E"}
                  />
                );
              })}
            {(fx.type === "loosen" || fx.type === "weed") &&
              deco.clods.slice(0, 14).map((c, i) => {
                const [x, y] = iso(c.p[0], c.p[1], HS + 6);
                return (
                  <circle
                    key={i}
                    className="fx-puff"
                    style={{ animationDelay: `${(i % 5) * 0.08}s` }}
                    cx={x}
                    cy={y}
                    r={9}
                    fill={fx.type === "weed" ? "#9DBB66" : "#C9A57C"}
                    opacity={0.6}
                  />
                );
              })}
            {fx.type === "harvest" &&
              plants.slice(0, 10).map((p, i) => {
                const [x, y] = iso(p.x, p.y, HS + 6);
                return (
                  <g key={i} transform={`translate(${x} ${y})`}>
                    <g className="fx-pop" style={{ animationDelay: `${i * 0.05}s` }}>
                      <Radish size={10} />
                    </g>
                  </g>
                );
              })}
          </g>
        )}

        <FarmEnvironment layer="foreground" />

        {/* Interactive watering zone: only present while watering mode is active */}
        {watering && (
          <g>
            <polygon
              points={soilPoly}
              className="water-zone"
              role="button"
              tabIndex={0}
              aria-label="Полить грядку"
              onKeyDown={onWaterKeyDown}
              fill="#8EC5E8"
              fillOpacity={0.12}
              stroke="#8EC5E8"
              strokeDasharray="8 6"
              strokeWidth={2}
              pointerEvents="all"
              style={{ cursor: "crosshair" }}
              data-testid="water-zone"
            />
            <g clipPath="url(#soilClip)" pointerEvents="none" data-testid="water-trail">
              <polyline
                ref={trailShadowRef}
                points=""
                fill="none"
                stroke="#3E2416"
                strokeOpacity={0.45}
                strokeWidth={26}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                ref={trailHighlightRef}
                points=""
                fill="none"
                stroke="#8EC5E8"
                strokeOpacity={0.75}
                strokeWidth={8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        )}
        {/* Sunlight wash */}
        <rect x={-85} y={-155} width={970} height={825} fill="url(#sun)" pointerEvents="none" />
      </svg>
    </div>
  );
}

function WateringCan() {
  return (
    <g>
      <ellipse cx={0} cy={30} rx={38} ry={9} fill="#2F3B1E" opacity={0.3} />
      <path d="M-26 -6 L 22 -6 L 26 28 L -30 28 Z" fill="#6E9AA8" />
      <path d="M-26 -6 L 22 -6 L 23 2 L -27 2 Z" fill="#8FB8C4" />
      <path d="M22 4 L 56 -26 L 60 -22 L 26 14 Z" fill="#5C8592" />
      <ellipse cx={59} cy={-25} rx={6} ry={4} fill="#7FA9B6" transform="rotate(-40 59 -25)" />
      <path d="M-24 -6 C -40 -40, 20 -40, 10 -6" stroke="#4E7581" strokeWidth={5} fill="none" />
      <path d="M-18 4 L -16 24" stroke="#fff" strokeWidth={3} opacity={0.3} strokeLinecap="round" />
    </g>
  );
}

function WaterFx({
  liters,
  method,
  drops,
}: {
  liters: number;
  method: "can" | "shower";
  drops: { p: readonly [number, number]; d: number }[];
}) {
  // More litres → more drops (2 л ≈ 1/3, 6 л = all + extra wave).
  const count = Math.round((drops.length * liters) / 6);
  const wave = liters >= 6 ? drops : [];
  if (method === "can") {
    // The permanent can is at (700, 400); its spout tip is near (759, 375).
    // Keep the tool visible and animate only the stream and droplets during the water effect.
    const [sx, sy] = [759, 375];
    return (
      <g data-testid="fx-water-can" data-liters={liters}>
        <path
          className="fx-fall"
          d={`M${sx} ${sy} Q 720 425 650 465`}
          stroke="#8EC5E8"
          strokeWidth={2 + liters / 2}
          strokeLinecap="round"
          fill="none"
          opacity={0.85}
          style={{ animationDelay: "0.25s" }}
        />
        {[...drops.slice(0, count), ...wave].map((d, i) => {
          // Narrow stream: drops gather in a tight band near the bed centre.
          const [x, y] = iso(
            L / 2 + (d.p[0] - L / 2) * 0.35,
            W / 2 + (d.p[1] - W / 2) * 0.35,
            HS + 6,
          );
          return (
            <path
              key={i}
              className="fx-fall"
              style={{ animationDelay: `${0.25 + d.d + (i >= count ? 0.4 : 0)}s` }}
              d={`M${x} ${y - 6} q 3 5 0 7 q -3 -2 0 -7 Z`}
              fill="#8EC5E8"
            />
          );
        })}
      </g>
    );
  }
  return (
    <g data-testid="fx-water-shower" data-liters={liters}>
      {[...drops.slice(0, count), ...wave].flatMap((d, i) => {
        // Wide fan: each drop splits into a soft trio spread across the whole bed.
        const [x, y] = iso(d.p[0], d.p[1], HS + 6);
        return [-14, 0, 14].map((dx, j) => (
          <circle
            key={`${i}-${j}`}
            className="fx-fall"
            style={{ animationDelay: `${0.1 + d.d + j * 0.08 + (i >= count ? 0.4 : 0)}s` }}
            cx={x + dx}
            cy={y - 4 + Math.abs(dx) * 0.2}
            r={2.2}
            fill="#B5DDF2"
            opacity={0.85}
          />
        ));
      })}
    </g>
  );
}

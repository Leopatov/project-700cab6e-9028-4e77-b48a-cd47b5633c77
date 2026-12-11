import { useId } from "react";
import type { CropId, MoistureBand, Stage } from "@/game/logic";

// Illustration palette (art colors, not UI tokens).
const LEAF = {
  fresh: "#6E9E3F",
  deep: "#4C7A2E",
  vein: "#C9DE8E",
  dry: "#A7A24E",
  dryDeep: "#857F35",
  wet: "#3F6B31",
};
const CARROT = {
  body: "#EB8A2F",
  light: "#F8B163",
  shade: "#C2611B",
  frond: "#5E9B3A",
  frondDry: "#9C9A48",
};
const RADISH = { body: "#D9474A", light: "#F07C72", shade: "#A92E36" };

// Only the exposed shoulder is drawn: the tapered base disappears into the soil.
function RootShoulder({ crop, mature }: { crop: CropId; mature: boolean }) {
  const contactId = useId();
  const carrot = crop === "carrot";
  const w = carrot ? (mature ? 9 : 6) : mature ? 13 : 9;
  const h = carrot ? (mature ? 19 : 12) : mature ? 16 : 10;
  const buriedTip = mature ? 3 : 2;
  const palette = carrot ? CARROT : RADISH;
  const body = carrot
    ? `M0 ${-h} C${-w * 0.8} ${-h} ${-w} ${-h * 0.65} ${-w * 0.75} ${-h * 0.35} Q${-w * 0.45} 0 1 ${buriedTip} Q${w * 0.65} 0 ${w * 0.85} ${-h * 0.4} C${w} ${-h * 0.75} ${w * 0.65} ${-h} 0 ${-h} Z`
    : `M0 ${-h} C${-w * 0.7} ${-h} ${-w} ${-h * 0.65} ${-w} ${-h * 0.35} C${-w} ${-h * 0.05} ${-w * 0.35} 1 0 ${buriedTip} C${w * 0.35} 1 ${w} ${-h * 0.05} ${w} ${-h * 0.35} C${w} ${-h * 0.65} ${w * 0.7} ${-h} 0 ${-h} Z`;
  return (
    <g data-root-shoulder={crop}>
      <defs>
        <radialGradient id={contactId}>
          <stop offset="0%" stopColor="var(--farm-ink)" />
          <stop offset="100%" stopColor="var(--farm-ink)" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse
        data-root-contact-shadow
        cx={0}
        cy={1.5}
        rx={w * 1.15}
        ry={w * 0.3}
        fill={`url(#${contactId})`}
        opacity={0.2}
        pointerEvents="none"
      />
      <path data-root-body d={body} fill={palette.body} />
      <path
        d={`M${w * 0.2} ${-h * 0.85} Q${w * 0.85} ${-h * 0.6} ${w * 0.55} ${-h * 0.25} L0 ${buriedTip} Q${w * 0.4} ${-h * 0.45} ${w * 0.2} ${-h * 0.85} Z`}
        fill={palette.shade}
        opacity={0.4}
      />
      <ellipse
        cx={-w * 0.35}
        cy={-h * 0.67}
        rx={w * 0.25}
        ry={h * 0.14}
        transform={`rotate(-18 ${-w * 0.35} ${-h * 0.67})`}
        fill={palette.light}
        opacity={0.9}
      />
      {carrot && (
        <path
          d={`M${-w * 0.65} ${-h * 0.4} l${w * 0.65} 1 M${w * 0.1} ${-h * 0.18} l${w * 0.4} -0.5`}
          stroke={palette.shade}
          strokeWidth={0.8}
          fill="none"
        />
      )}
      {/* A shallow perspective-flattened contact lip hides the tip, not the shoulder. */}
      <path
        data-root-soil-contact
        d={`M${-w * 0.8} 0 Q0 ${buriedTip + 2} ${w * 0.8} 0 Q0 ${buriedTip + 4} ${-w * 0.8} 0 Z`}
        fill="var(--farm-soil)"
        opacity={0.85}
      />
    </g>
  );
}

function leafPath(len: number, w: number) {
  // Radish-like leaf: slightly lobed near the base, rounded tip.
  return `M0 0 C ${w * 0.25} ${-len * 0.2} ${w * 0.7} ${-len * 0.35} ${w * 0.45} ${-len * 0.5}
    C ${w * 0.75} ${-len * 0.62} ${w * 0.6} ${-len * 0.95} 0 ${-len}
    C ${-w * 0.6} ${-len * 0.95} ${-w * 0.75} ${-len * 0.62} ${-w * 0.45} ${-len * 0.5}
    C ${-w * 0.7} ${-len * 0.35} ${-w * 0.25} ${-len * 0.2} 0 0 Z`;
}

function Leaf({
  len,
  w,
  angle,
  fill,
  dark,
  spots,
}: {
  len: number;
  w: number;
  angle: number;
  fill: string;
  dark: string;
  spots: boolean;
}) {
  return (
    <g transform={`rotate(${angle})`}>
      <path d={leafPath(len, w)} fill={fill} stroke={dark} strokeWidth={0.8} />
      <path d={`M0 0 L0 ${-len * 0.92}`} stroke={LEAF.vein} strokeWidth={0.9} opacity={0.8} />
      <path
        d={`M0 ${-len * 0.45} L${w * 0.28} ${-len * 0.62} M0 ${-len * 0.62} L${-w * 0.26} ${-len * 0.78} M0 ${-len * 0.3} L${-w * 0.25} ${-len * 0.42}`}
        stroke={LEAF.vein}
        strokeWidth={0.6}
        opacity={0.6}
      />
      <path d={leafPath(len, w)} fill="url(#leafShine)" opacity={0.5} />
      {spots && <circle cx={w * 0.12} cy={-len * 0.7} r={1.6} fill="#8A5A2B" opacity={0.8} />}
    </g>
  );
}

function Frond({
  len,
  angle,
  color,
  droop,
}: {
  len: number;
  angle: number;
  color: string;
  droop: number;
}) {
  // Feathery, finely divided carrot leaf: a stem with paired leaflets.
  const n = Math.max(2, Math.round(len / 6));
  const bend = 4 * droop * Math.sign(angle || 1);
  return (
    <g transform={`rotate(${angle})`}>
      <path
        d={`M0 0 Q ${bend} ${-len * 0.5} ${bend * 1.6} ${-len}`}
        stroke={color}
        strokeWidth={1.1}
        fill="none"
      />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 1) / (n + 1);
        const y = -len * t;
        const x = bend * 1.6 * t * t;
        const l = 5 * (1 - t * 0.5);
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path
              d={`M0 0 l ${-l} ${-l * 0.5 * droop} M0 0 l ${l} ${-l * 0.5 * droop}`}
              stroke={color}
              strokeWidth={1.4}
              strokeLinecap="round"
            />
            <circle cx={-l} cy={-l * 0.5 * droop} r={1.2} fill={color} />
            <circle cx={l} cy={-l * 0.5 * droop} r={1.2} fill={color} />
          </g>
        );
      })}
      <circle cx={bend * 1.6} cy={-len} r={1.8} fill={color} />
    </g>
  );
}

function CarrotPlant({
  stage,
  band,
  health,
  sway,
}: {
  stage: Stage;
  band: MoistureBand;
  health: number;
  sway: boolean;
}) {
  const dry = band === "dry" || health < 45;
  const wet = band === "over";
  const color = dry ? CARROT.frondDry : wet ? "#3F6B31" : CARROT.frond;
  const droop = band === "dry" ? 1.6 : health < 45 ? 1.3 : 1;
  if (stage === "sprout") {
    return (
      <g className={sway ? "plant-sway" : undefined}>
        {[-14, 0, 14].map((a) => (
          <path
            key={a}
            d={`M0 0 Q ${a * 0.2 * droop} -6 ${a * 0.35 * droop} -12`}
            transform={`rotate(${a})`}
            stroke={color}
            strokeWidth={1.3}
            strokeLinecap="round"
            fill="none"
          />
        ))}
      </g>
    );
  }
  const cfg =
    stage === "leaves"
      ? { n: 5, len: 24, top: 0 }
      : stage === "root"
        ? { n: 7, len: 32, top: 12 }
        : { n: 9, len: 40, top: 19 };
  return (
    <g>
      <ellipse
        cx={0}
        cy={1}
        rx={cfg.len * 0.4 + 4}
        ry={(cfg.len * 0.4 + 4) * 0.4}
        fill="#1E120A"
        opacity={0.28}
      />
      {(stage === "root" || stage === "mature") && (
        <RootShoulder crop="carrot" mature={stage === "mature"} />
      )}
      <g transform={`translate(0 ${-cfg.top})`}>
        <g className={sway ? "plant-sway" : undefined}>
          {Array.from({ length: cfg.n }, (_, i) => {
            const a = (i - (cfg.n - 1) / 2) * 13 * droop;
            return (
              <Frond
                key={i}
                len={cfg.len * (1 - Math.abs(a) / 160)}
                angle={a}
                color={i % 2 ? color : dry ? CARROT.frondDry : "#76AE48"}
                droop={droop}
              />
            );
          })}
        </g>
      </g>
    </g>
  );
}

export function Carrot({ size = 12 }: { size?: number }) {
  return (
    <g>
      {[-30, -8, 14].map((a, i) => (
        <path
          key={a}
          d={`M0 ${-size * 0.5} q ${a * 0.1} ${-size * 0.8} ${a * 0.25} ${-size * 1.5}`}
          stroke={i % 2 ? CARROT.frond : LEAF.deep}
          strokeWidth={1.8}
          fill="none"
          strokeLinecap="round"
        />
      ))}
      <path
        d={`M${-size * 0.45} ${-size * 0.5} Q 0 ${-size * 0.75} ${size * 0.45} ${-size * 0.5} L ${size * 0.06} ${size * 1.6} Q 0 ${size * 1.7} ${-size * 0.06} ${size * 1.6} Z`}
        fill={CARROT.body}
      />
      <path
        d={`M${-size * 0.3} 0 h ${size * 0.25} M${0} ${size * 0.5} h ${size * 0.2} M${-size * 0.15} ${size * 0.95} h ${size * 0.15}`}
        stroke={CARROT.shade}
        strokeWidth={0.9}
      />
      <path
        d={`M${-size * 0.25} ${-size * 0.35} L ${-size * 0.05} ${size * 0.9}`}
        stroke={CARROT.light}
        strokeWidth={1.4}
        opacity={0.8}
        strokeLinecap="round"
      />
    </g>
  );
}

export function Plant({
  crop = "radish",
  stage,
  band,
  health,
  sway = true,
}: {
  crop?: CropId;
  stage: Stage;
  band: MoistureBand;
  health: number;
  sway?: boolean;
}) {
  if (crop === "carrot" && stage !== "sown")
    return <CarrotPlant stage={stage} band={band} health={health} sway={sway} />;
  const dry = band === "dry";
  const wet = band === "over";
  const weak = health < 45;
  const fill = dry || weak ? LEAF.dry : wet ? LEAF.wet : LEAF.fresh;
  const dark = dry || weak ? LEAF.dryDeep : LEAF.deep;
  const droop = dry ? 1.45 : weak ? 1.25 : 1;
  const spots = health < 60;

  if (stage === "sown") {
    return (
      <g>
        <ellipse cx={0} cy={0} rx={4} ry={1.8} fill="#3A2416" opacity={0.6} />
        <ellipse cx={0.5} cy={-0.6} rx={1.6} ry={1.1} fill="#B48A5A" />
      </g>
    );
  }

  const cfg =
    stage === "sprout"
      ? { n: 2, len: 9, w: 9, spread: 42, bulb: 0 }
      : stage === "leaves"
        ? { n: 4, len: 20, w: 12, spread: 34, bulb: 0 }
        : stage === "root"
          ? { n: 5, len: 27, w: 14, spread: 32, bulb: 6 }
          : { n: 6, len: 34, w: 16, spread: 30, bulb: 10 };

  const angles = Array.from(
    { length: cfg.n },
    (_, i) => (i - (cfg.n - 1) / 2) * cfg.spread * droop,
  );
  // draw outer leaves first
  const order = angles.map((a, i) => ({ a, i })).sort((p, q) => Math.abs(q.a) - Math.abs(p.a));

  return (
    <g>
      <ellipse
        cx={0}
        cy={1}
        rx={cfg.len * 0.55 + 4}
        ry={(cfg.len * 0.55 + 4) * 0.4}
        fill="#1E120A"
        opacity={0.28}
      />
      {(stage === "root" || stage === "mature") && (
        <RootShoulder crop="radish" mature={stage === "mature"} />
      )}
      <g transform={`translate(0 ${stage === "root" ? -10 : stage === "mature" ? -16 : 0})`}>
        <g className={sway ? "plant-sway" : undefined}>
          {stage === "sprout" ? (
            <g>
              <path d="M0 0 Q1 -5 0 -9" stroke="#8DB35A" strokeWidth={1.6} fill="none" />
              {[-1, 1].map((d) => (
                <ellipse
                  key={d}
                  cx={d * 5}
                  cy={-11 + (dry ? 3 : 0)}
                  rx={5.2}
                  ry={3}
                  fill={fill}
                  stroke={dark}
                  strokeWidth={0.6}
                  transform={`rotate(${d * (dry ? 35 : 18)} ${d * 5} -11)`}
                />
              ))}
            </g>
          ) : (
            order.map(({ a, i }) => (
              <Leaf
                key={i}
                len={cfg.len * (1 - Math.abs(a) / 220)}
                w={cfg.w}
                angle={a}
                fill={fill}
                dark={dark}
                spots={spots && i % 2 === 0}
              />
            ))
          )}
        </g>
      </g>
    </g>
  );
}

export function Radish({ size = 12 }: { size?: number }) {
  return (
    <g>
      <path
        d={`M0 ${-size * 0.6} C -3 ${-size * 1.6} -8 ${-size * 2} -10 ${-size * 2.1}`}
        stroke={LEAF.deep}
        strokeWidth={2}
        fill="none"
      />
      <path
        d={`M0 ${-size * 0.6} C 2 ${-size * 1.6} 7 ${-size * 1.9} 9 ${-size * 2.2}`}
        stroke={LEAF.fresh}
        strokeWidth={2.2}
        fill="none"
      />
      <ellipse cx={0} cy={0} rx={size * 0.75} ry={size * 0.65} fill={RADISH.body} />
      <ellipse
        cx={-size * 0.25}
        cy={-size * 0.25}
        rx={size * 0.28}
        ry={size * 0.18}
        fill={RADISH.light}
      />
      <path
        d={`M0 ${size * 0.6} Q 1 ${size * 1.1} 3 ${size * 1.5}`}
        stroke="#F3E1D0"
        strokeWidth={1.2}
        fill="none"
      />
    </g>
  );
}

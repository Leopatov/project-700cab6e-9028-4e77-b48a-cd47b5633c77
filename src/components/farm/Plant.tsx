import type { MoistureBand, Stage } from "@/game/logic";

// Illustration palette (art colors, not UI tokens).
const LEAF = { fresh: "#6E9E3F", deep: "#4C7A2E", vein: "#C9DE8E", dry: "#A7A24E", dryDeep: "#857F35", wet: "#3F6B31" };
const RADISH = { body: "#D9474A", light: "#F07C72", shade: "#A92E36" };

function leafPath(len: number, w: number) {
  // Radish-like leaf: slightly lobed near the base, rounded tip.
  return `M0 0 C ${w * 0.25} ${-len * 0.2} ${w * 0.7} ${-len * 0.35} ${w * 0.45} ${-len * 0.5}
    C ${w * 0.75} ${-len * 0.62} ${w * 0.6} ${-len * 0.95} 0 ${-len}
    C ${-w * 0.6} ${-len * 0.95} ${-w * 0.75} ${-len * 0.62} ${-w * 0.45} ${-len * 0.5}
    C ${-w * 0.7} ${-len * 0.35} ${-w * 0.25} ${-len * 0.2} 0 0 Z`;
}

function Leaf({ len, w, angle, fill, dark, spots }: { len: number; w: number; angle: number; fill: string; dark: string; spots: boolean }) {
  return (
    <g transform={`rotate(${angle})`}>
      <path d={leafPath(len, w)} fill={fill} stroke={dark} strokeWidth={0.8} />
      <path d={`M0 0 L0 ${-len * 0.92}`} stroke={LEAF.vein} strokeWidth={0.9} opacity={0.8} />
      <path d={`M0 ${-len * 0.45} L${w * 0.28} ${-len * 0.62} M0 ${-len * 0.62} L${-w * 0.26} ${-len * 0.78} M0 ${-len * 0.3} L${-w * 0.25} ${-len * 0.42}`} stroke={LEAF.vein} strokeWidth={0.6} opacity={0.6} />
      <path d={leafPath(len, w)} fill="url(#leafShine)" opacity={0.5} />
      {spots && <circle cx={w * 0.12} cy={-len * 0.7} r={1.6} fill="#8A5A2B" opacity={0.8} />}
    </g>
  );
}

export function Plant({ stage, band, health, sway = true }: { stage: Stage; band: MoistureBand; health: number; sway?: boolean }) {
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

  const angles = Array.from({ length: cfg.n }, (_, i) => (i - (cfg.n - 1) / 2) * cfg.spread * droop);
  // draw outer leaves first
  const order = angles.map((a, i) => ({ a, i })).sort((p, q) => Math.abs(q.a) - Math.abs(p.a));

  return (
    <g>
      <ellipse cx={0} cy={1} rx={cfg.len * 0.55 + 4} ry={(cfg.len * 0.55 + 4) * 0.4} fill="#1E120A" opacity={0.28} />
      {cfg.bulb > 0 && (
        <g>
          <ellipse cx={0} cy={-cfg.bulb * 0.15} rx={cfg.bulb} ry={cfg.bulb * 0.72} fill={RADISH.body} />
          <ellipse cx={cfg.bulb * 0.25} cy={-cfg.bulb * 0.05} rx={cfg.bulb * 0.55} ry={cfg.bulb * 0.45} fill={RADISH.shade} opacity={0.35} />
          <ellipse cx={-cfg.bulb * 0.35} cy={-cfg.bulb * 0.35} rx={cfg.bulb * 0.35} ry={cfg.bulb * 0.22} fill={RADISH.light} opacity={0.9} />
          <path d={`M${-cfg.bulb} ${cfg.bulb * 0.2} Q0 ${cfg.bulb * 0.6} ${cfg.bulb} ${cfg.bulb * 0.2}`} fill="#5A3520" opacity={0.55} />
        </g>
      )}
      <g className={sway ? "plant-sway" : undefined}>
        {stage === "sprout" ? (
          <g>
            <path d="M0 0 Q1 -5 0 -9" stroke="#8DB35A" strokeWidth={1.6} fill="none" />
            {[-1, 1].map((d) => (
              <ellipse key={d} cx={d * 5} cy={-11 + (dry ? 3 : 0)} rx={5.2} ry={3} fill={fill} stroke={dark} strokeWidth={0.6} transform={`rotate(${d * (dry ? 35 : 18)} ${d * 5} -11)`} />
            ))}
          </g>
        ) : (
          order.map(({ a, i }) => (
            <Leaf key={i} len={cfg.len * (1 - Math.abs(a) / 220)} w={cfg.w} angle={a} fill={fill} dark={dark} spots={spots && i % 2 === 0} />
          ))
        )}
      </g>
    </g>
  );
}

export function Radish({ size = 12 }: { size?: number }) {
  return (
    <g>
      <path d={`M0 ${-size * 0.6} C -3 ${-size * 1.6} -8 ${-size * 2} -10 ${-size * 2.1}`} stroke={LEAF.deep} strokeWidth={2} fill="none" />
      <path d={`M0 ${-size * 0.6} C 2 ${-size * 1.6} 7 ${-size * 1.9} 9 ${-size * 2.2}`} stroke={LEAF.fresh} strokeWidth={2.2} fill="none" />
      <ellipse cx={0} cy={0} rx={size * 0.75} ry={size * 0.65} fill={RADISH.body} />
      <ellipse cx={-size * 0.25} cy={-size * 0.25} rx={size * 0.28} ry={size * 0.18} fill={RADISH.light} />
      <path d={`M0 ${size * 0.6} Q 1 ${size * 1.1} 3 ${size * 1.5}`} stroke="#F3E1D0" strokeWidth={1.2} fill="none" />
    </g>
  );
}

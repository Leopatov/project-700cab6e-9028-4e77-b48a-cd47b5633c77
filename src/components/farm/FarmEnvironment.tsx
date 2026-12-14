/** Decorative SVG only: deliberately has no access to game state or actions. */
const c = {
  grass: "var(--farm-grass)",
  grassLight: "var(--farm-grass-light)",
  leaf: "var(--farm-leaf)",
  leafLight: "var(--farm-leaf-light)",
  leafDark: "var(--farm-leaf-dark)",
  wood: "var(--farm-wood)",
  woodLight: "var(--farm-wood-light)",
  woodDark: "var(--farm-wood-dark)",
  wall: "var(--farm-wall)",
  wallShade: "var(--farm-wall-shade)",
  roof: "var(--farm-roof)",
  roofShade: "var(--farm-roof-shade)",
  path: "var(--farm-path)",
  stone: "var(--farm-stone)",
  soil: "var(--farm-soil)",
  water: "var(--farm-water)",
  waterLight: "var(--farm-water-light)",
  waterShade: "var(--farm-water-shade)",
  cream: "var(--farm-cream)",
  ink: "var(--farm-ink)",
  fruit: "var(--farm-fruit)",
  shadow: "var(--farm-shadow)",
};

function MeadowPatch({
  x,
  y,
  scale = 1,
  phaseOffsetMs = 0,
}: {
  x: number;
  y: number;
  scale?: number;
  phaseOffsetMs?: number;
}) {
  const blades = [
    "M-22 4 C-26 -5 -24 -11 -19 -15 C-16 -7 -18 0 -22 4Z",
    "M-15 5 C-18 -5 -14 -13 -9 -17 C-8 -8 -10 0 -15 5Z",
    "M-7 5 C-10 -4 -6 -12 -1 -15 C1 -7 -2 1 -7 5Z",
    "M2 5 C0 -5 4 -12 9 -15 C10 -7 7 1 2 5Z",
    "M11 5 C9 -4 14 -11 19 -13 C19 -6 16 1 11 5Z",
    "M18 5 C18 -2 22 -8 26 -9 C25 -3 22 2 18 5Z",
  ];
  const flowers = [
    { x: -12, y: -7, scale: 0.82 },
    { x: 0, y: -12, scale: 1 },
    { x: 14, y: -6, scale: 0.72 },
  ];

  return (
    <g
      data-scenery="meadow-patch"
      data-meadow-phase-offset-ms={phaseOffsetMs}
      transform={`translate(${x} ${y}) scale(${scale})`}
    >
      <ellipse
        data-scenery-shadow="meadow-patch"
        cy={5}
        rx={26}
        ry={8}
        fill={c.shadow}
        opacity={0.14}
        filter="url(#farm-environment-contact-shadow)"
        transform="translate(2 3)"
      />
      <path
        d="M-25 4 C-19 -3 -9 -6 0 -3 C10 -9 19 -5 25 4 C13 10 -14 10 -25 4Z"
        fill={c.grassLight}
        opacity={0.28}
      />
      <g data-meadow-grass>
        {blades.map((d, i) => (
          <path
            key={i}
            data-meadow-blade
            className="meadow-sway"
            style={{ animationDelay: `${phaseOffsetMs + i * 160}ms` }}
            d={d}
            fill={i % 2 === 0 ? c.leaf : c.leafLight}
            stroke={c.leafDark}
            strokeWidth={0.6}
            strokeLinejoin="round"
          />
        ))}
      </g>
      {flowers.map(({ x: flowerX, y: flowerY, scale: flowerScale }, i) => (
        <g
          key={i}
          data-meadow-flower
          transform={`translate(${flowerX} ${flowerY}) scale(${flowerScale})`}
        >
          <path d="M0 5 Q-1 1 0 -4" stroke={c.leafDark} strokeWidth={1.2} fill="none" />
          <path d="M0 2 Q-5 -2 -6 1 Q-3 4 0 3Z" fill={c.leaf} />
          <g fill={c.cream}>
            <ellipse cy={-5} rx={2.2} ry={3.1} />
            <ellipse cx={4.5} cy={-1.5} rx={2.2} ry={3.1} transform="rotate(58 4.5 -1.5)" />
            <ellipse cx={2.8} cy={3.8} rx={2.2} ry={3.1} transform="rotate(145 2.8 3.8)" />
            <ellipse cx={-2.8} cy={3.8} rx={2.2} ry={3.1} transform="rotate(-145 -2.8 3.8)" />
            <ellipse cx={-4.5} cy={-1.5} rx={2.2} ry={3.1} transform="rotate(-58 -4.5 -1.5)" />
          </g>
          <circle r={1.7} fill={c.woodLight} />
        </g>
      ))}
      <path d="M-25 5 l3 -2 5 1 1 3 -6 1Z" fill={c.stone} opacity={0.88} />
      <path d="M19 5 l3 -2 4 1 1 3 -5 1Z" fill={c.stone} opacity={0.8} />
    </g>
  );
}

function Tree({
  x,
  y,
  scale = 1,
  fruit = false,
}: {
  x: number;
  y: number;
  scale?: number;
  fruit?: boolean;
}) {
  return (
    <g data-scenery="tree" transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse
        data-scenery-shadow="tree"
        cy={10}
        rx={48}
        ry={15}
        fill={c.shadow}
        opacity={0.18}
        filter="url(#farm-environment-contact-shadow)"
        transform="translate(3 6)"
      />
      {/* Local occlusion hugs the trunk foot; the broad cast shadow stays unchanged. */}
      <ellipse
        data-scenery-ao="tree"
        cy={6}
        rx={12}
        ry={4}
        fill={c.shadow}
        opacity={0.14}
        filter="url(#farm-environment-contact-shadow)"
        pointerEvents="none"
      />
      <path d="M-7 5 L-5 -58 L8 -60 L7 5 Z" fill={c.woodDark} />
      <path d="M0 -28 L-20 -48 M2 -38 L22 -64" stroke={c.wood} strokeWidth={7} fill="none" />
      {/* Deep underside keeps the canopy connected while the smaller masses add volume. */}
      <path
        data-foliage-mass
        d="M-43 -45 C-64 -65 -44 -94 -27 -95 C-25 -124 18 -127 31 -103 C63 -100 65 -60 39 -48 C24 -29 -25 -28 -43 -45Z"
        fill={c.leafDark}
      />
      {/* Left crown: an irregular overlapping mass, not a single flat circle. */}
      <path
        data-foliage-mass
        d="M-43 -56 C-57 -62 -62 -76 -54 -88 C-48 -99 -35 -101 -25 -93 C-22 -108 -8 -114 5 -107 C17 -100 17 -86 8 -76 C-3 -63 -28 -48 -43 -56Z"
        fill={c.leaf}
      />
      {/* Upper crown catches the light and sits slightly behind the side masses. */}
      <path
        data-foliage-mass
        d="M-28 -86 C-36 -99 -26 -115 -11 -117 C-4 -126 15 -127 26 -116 C39 -103 31 -86 17 -80 C1 -73 -18 -74 -28 -86Z"
        fill={c.leaf}
      />
      {/* Right crown overlaps the centre to give the tree a rounded, asymmetric silhouette. */}
      <path
        data-foliage-mass
        d="M-4 -66 C1 -79 12 -88 25 -84 C30 -99 45 -102 55 -90 C65 -76 59 -59 43 -51 C27 -44 7 -51 -4 -66Z"
        fill={c.leaf}
      />
      <path
        data-foliage-mass
        d="M-22 -73 C-14 -88 1 -95 15 -89 C29 -84 31 -68 18 -59 C4 -50 -14 -57 -22 -73Z"
        fill={c.leafDark}
        opacity={0.32}
      />
      {/* Restrained canopy highlights follow the curved leaf masses. */}
      <g fill="none" stroke={c.leafLight} strokeLinecap="round">
        <path d="M-38 -91 C-34 -104 -20 -111 -7 -106" strokeWidth={7} opacity={0.48} />
        <path d="M6 -116 C17 -123 29 -115 30 -104" strokeWidth={5} opacity={0.42} />
        <path d="M30 -79 C39 -87 50 -82 52 -73" strokeWidth={4} opacity={0.34} />
        <path
          d="M-26 -72 Q-19 -80 -11 -82 M17 -68 Q25 -75 34 -76"
          strokeWidth={1.6}
          opacity={0.42}
        />
      </g>
      {fruit &&
        (
          [
            [-26, -69],
            [7, -91],
            [31, -67],
            [-2, -49],
          ] as [number, number][]
        ).map(([fx, fy], i) => (
          <g key={i} data-fruit>
            <circle cx={fx} cy={fy} r={6} fill={c.fruit} />
            <path d={`M${fx} ${fy - 5} l2 -4`} stroke={c.woodDark} strokeWidth={2} />
          </g>
        ))}
    </g>
  );
}

/**
 * Wall-top corners A(-87,-13), B(5,29), C(83,-8); hidden corner D = A + (C - B) = (-9,-50).
 * Gable roof with its ridge parallel to A–B, raised 70 above the B–C / A–D midpoints:
 * R1 = (44,-59.5) over B–C, R2 = (-48,-101.5) over A–D. The roof is a solid slab: its
 * underside rests exactly on the wall tops (A–B and the gable rakes B–R1–C), its top surface
 * is the same outline lifted by T = 8. Visible faces: the eave fascia A–B–B'–A' standing on
 * the wall top, the slab end B–R1–C–C'–R1'–B' over the gable, and the front slope A'–B'–R1'–R2'.
 * The back slope and the A–D slab end face away from the viewer, so they are never visible.
 */
function Building({ barn = false }: { barn?: boolean }) {
  const edge = barn ? c.ink : c.woodDark;
  return (
    <g
      data-scenery={barn ? "barn" : "cottage"}
      transform={barn ? "translate(570 10) scale(.9)" : "translate(175 12)"}
    >
      <ellipse
        data-scenery-shadow={barn ? "barn" : "cottage"}
        cx={12}
        cy={58}
        rx={111}
        ry={28}
        fill={c.shadow}
        opacity={0.18}
        filter="url(#farm-environment-contact-shadow)"
        transform="translate(4 7)"
      />
      {/* Follow the two visible wall feet, behind the unchanged wall silhouettes. */}
      <path
        data-scenery-ao={barn ? "barn" : "cottage"}
        d="M-87 45 L5 87 L83 48"
        fill="none"
        stroke={c.shadow}
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.12}
        filter="url(#farm-environment-contact-shadow)"
        pointerEvents="none"
      />
      <polygon points="-87,-13 5,29 5,87 -87,45" fill={barn ? c.roofShade : c.wall} />
      <polygon points="5,29 44,-59.5 83,-8 83,48 5,87" fill={barn ? c.roof : c.wallShade} />
      {!barn && (
        /* Chimney rises from the hidden back slope; the front slope covers its base. */
        <g>
          <polygon points="1,-55 17,-62 17,-125 1,-118" fill={c.wallShade} />
          <polygon points="-10,-60 1,-55 1,-118 -10,-123" fill={c.wall} />
          <polygon points="-13,-124 4,-132 20,-125 3,-117" fill={c.woodDark} />
        </g>
      )}
      {/* Slab end over the gable: underside = gable rakes B–R1–C, top = the same rakes lifted. */}
      <polygon
        points="5,29 44,-59.5 83,-8 83,-16 44,-67.5 5,21"
        fill={barn ? c.wood : c.roofShade}
      />
      {/* Eave fascia standing on the left wall top A–B. */}
      <polygon points="-87,-13 5,29 5,21 -87,-21" fill={barn ? c.wood : c.roofShade} />
      {/* Front slope, lifted by the slab thickness. */}
      <polygon points="-87,-21 5,21 44,-67.5 -48,-109.5" fill={barn ? c.woodDark : c.roof} />
      <path
        d="M-74 -50.5 L18 -8.5 M-61 -80 L31 -38"
        stroke={barn ? c.woodLight : c.wallShade}
        strokeWidth={2}
        opacity={0.5}
      />
      {/* Inner slab edges: eave line and the front-slope / gable-end crease. */}
      <path
        d="M-87 -21 L5 21 L44 -67.5"
        stroke={edge}
        strokeWidth={1.5}
        fill="none"
        opacity={0.55}
        strokeLinejoin="round"
      />
      {/* One continuous silhouette: wall top A → left rake → ridge → back rake → C. */}
      <path
        d="M-87 -13 L-87 -21 L-48 -109.5 L44 -67.5 L83 -16 L83 -8"
        stroke={c.woodDark}
        strokeWidth={3}
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {barn ? (
        <>
          <polygon
            points="20,36 67,14 67,55 20,77"
            fill={c.woodDark}
            stroke={c.cream}
            strokeWidth={3}
          />
          <path d="M20 36 L67 55 M67 14 L20 77 M43 26 L43 66" stroke={c.cream} strokeWidth={3} />
          <path
            d="M-72 0 L-72 42 M-55 8 L-55 50 M-38 16 L-38 59 M-21 24 L-21 67"
            stroke={c.wallShade}
            strokeWidth={2}
            opacity={0.5}
          />
          {/* Hayloft window on the B–C–R1 gable end. */}
          <polygon
            points="36,-12 52,-19.6 52,-1.6 36,6"
            fill={c.ink}
            stroke={c.cream}
            strokeWidth={3}
          />
          <g transform="translate(93 42)">
            <ellipse cy={15} rx={22} ry={9} fill={c.woodDark} />
            <path d="M-22 -1 L-22 15 Q0 29 22 15 L22 -1Z" fill={c.woodLight} />
            <ellipse rx={22} ry={9} fill={c.cream} />
            <path d="M-16 -5 L9 5 M-7 -7 L17 2" stroke={c.wood} strokeWidth={2} />
          </g>
        </>
      ) : (
        <>
          <polygon points="22,40 45,29 45,68 22,79" fill={c.woodDark} />
          <circle cx={39} cy={53} r={2} fill={c.woodLight} />
          <polygon
            points="-65,3 -36,16 -36,38 -65,25"
            fill={c.waterShade}
            stroke={c.cream}
            strokeWidth={4}
          />
          <path d="M-50 10 L-50 32 M-65 14 L-36 27" stroke={c.cream} strokeWidth={2} />
          <path d="M-68 29 L-32 45 L-32 51 L-68 35Z" fill={c.wood} />
          {[-62, -53, -44].map((x, i) => (
            <g key={x}>
              <circle cx={x} cy={28 + i * 4} r={5} fill={c.leaf} />
              <circle cx={x} cy={24 + i * 4} r={3} fill={c.fruit} />
            </g>
          ))}
          <polygon
            points="61,18 73,12 73,30 61,36"
            fill={c.waterShade}
            stroke={c.cream}
            strokeWidth={3}
          />
          <path d="M18 85 L51 70 L61 76 L28 92Z M28 92 L61 76 L61 82 L28 98Z" fill={c.stone} />
        </>
      )}
    </g>
  );
}

function Pen() {
  const fence = (points: string, posts: [number, number][]) => (
    <g>
      <polyline points={points} fill="none" stroke={c.woodDark} strokeWidth={5} />
      <polyline
        points={points}
        transform="translate(0 -13)"
        fill="none"
        stroke={c.woodLight}
        strokeWidth={5}
      />
      {posts.map(([x, y]) => (
        <path
          key={`${x}-${y}`}
          d={`M${x} ${y + 10} v-35`}
          stroke={c.wood}
          strokeWidth={7}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
  return (
    <g data-scenery="animal-pen" transform="translate(722 267)">
      <polygon
        data-scenery-shadow="animal-pen"
        points="-66,-19 13,-58 113,-10 33,35"
        transform="translate(3 8)"
        fill={c.shadow}
        opacity={0.18}
        filter="url(#farm-environment-contact-shadow)"
      />
      <polygon
        data-scenery-surface="animal-pen-ground"
        points="-66,-19 13,-58 113,-10 33,35"
        fill={c.grassLight}
        stroke={c.grass}
        strokeWidth={5}
      />
      {fence("-66,-19 13,-58 113,-10", [
        [-66, -19],
        [-27, -39],
        [13, -58],
        [63, -34],
        [113, -10],
      ])}
      {[
        [-12, -6],
        [51, -9],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <ellipse cx={2} cy={10} rx={25} ry={7} fill={c.shadow} opacity={0.15} />
          <path d="M-13 1 v12 M9 1 v12" stroke={c.woodDark} strokeWidth={5} strokeLinecap="round" />
          <path
            d="M-21 -5 C-27 -25 -1 -33 12 -20 C27 -17 22 4 7 6 C-7 10 -23 9 -21 -5Z"
            fill={c.cream}
          />
          <path d="M11 -14 C16 -23 27 -21 28 -10 L26 3 Q17 8 11 -3Z" fill={c.wallShade} />
          <path
            d="M14 -15 l-8 -6 M26 -15 l8 -5"
            stroke={c.wallShade}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <circle cx={23} cy={-9} r={2} fill={c.ink} />
          <path
            d="M-16 -13 Q-5 -20 3 -14"
            stroke={c.wall}
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ))}
      {fence("-66,-19 33,35 113,-10", [
        [-66, -19],
        [-16, 8],
        [33, 35],
        [73, 12],
        [113, -10],
      ])}
      <path
        d="M59 19 L88 3 L88 13 L59 29Z"
        fill={c.waterShade}
        stroke={c.woodDark}
        strokeWidth={3}
      />
    </g>
  );
}

function Pond() {
  return (
    <g data-scenery="pond" transform="translate(18 391)">
      <path
        data-scenery-shadow="pond-bank"
        d="M-70 -11 C-96 -43 -58 -74 -17 -60 C15 -77 82 -48 84 -13 C105 17 63 56 22 45 C-27 65 -91 29 -70 -11Z"
        transform="translate(3 7)"
        fill={c.shadow}
        opacity={0.16}
        filter="url(#farm-environment-contact-shadow)"
      />
      <path
        data-scenery-surface="pond-bank"
        d="M-70 -11 C-96 -43 -58 -74 -17 -60 C15 -77 82 -48 84 -13 C105 17 63 56 22 45 C-27 65 -91 29 -70 -11Z"
        fill={c.grassLight}
      />
      <path
        d="M-62 -10 C-87 -38 -52 -61 -15 -49 C19 -65 69 -39 72 -10 C94 13 57 43 21 35 C-21 51 -77 22 -62 -10Z"
        fill={c.waterShade}
        stroke={c.stone}
        strokeWidth={6}
      />
      <path
        d="M-57 -15 C-67 -37 -37 -45 -13 -36 C24 -54 65 -29 61 -10 C77 15 33 33 7 25 C-27 35 -68 13 -57 -15Z"
        fill={c.water}
      />
      {["M-41 -22 Q-24 -28 -9 -21", "M23 14 Q40 9 52 15", "M-37 12 Q-21 17 -9 13"].map(
        (d, index) => (
          <path
            key={d}
            className="pond-ripple"
            data-ripple-index={index}
            d={d}
            stroke={c.waterLight}
            strokeWidth={3}
            fill="none"
            strokeLinecap="round"
            style={{ animationDelay: `${index * 1.2}s` }}
          />
        ),
      )}
      {[
        [-44, 27],
        [45, -31],
        [61, 24],
      ].map(([x, y], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={10} ry={5} fill={c.leaf} />
          <path d={`M${x} ${y} l8 -3`} stroke={c.leafDark} strokeWidth={1} />
        </g>
      ))}
      <g data-scenery="bridge" transform="translate(-6 -7)">
        {/* All edges and joints use the same arch, translated across the deck. */}
        <path
          data-scenery-shadow="bridge-deck"
          d="M-62 5 Q-13 -28 54 -14 L68 -7 L68 5 Q19 -9 -48 24 L-62 17Z"
          transform="translate(0 4)"
          fill={c.shadow}
          opacity={0.22}
          filter="url(#farm-environment-contact-shadow)"
        />
        <path
          data-scenery-surface="bridge-underdeck"
          d="M-62 5 Q-13 -28 54 -14 L68 -7 L68 5 Q19 -9 -48 24 L-62 17Z"
          fill={c.woodDark}
        />
        <path d="M-48 12 Q1 -21 68 -7 L68 5 Q1 -9 -48 24Z" fill={c.wood} />
        <path d="M-62 5 Q-13 -28 54 -14 L68 -7 Q1 -21 -48 12Z" fill={c.woodLight} />
        {Array.from({ length: 9 }, (_, i) => (
          <path
            key={i}
            d={`M${-62 + 98 * (i / 8) + 18 * (i / 8) ** 2} ${5 - 66 * (i / 8) + 47 * (i / 8) ** 2} l14 7`}
            stroke={c.wood}
            strokeWidth={2}
          />
        ))}
        <path d="M-62 -18 Q-13 -51 54 -37" fill="none" stroke={c.woodDark} strokeWidth={4} />
        {[0, 1 / 3, 2 / 3, 1].map((t) => (
          <path
            key={t}
            d={`M${-62 + 98 * t + 18 * t ** 2} ${5 - 66 * t + 47 * t ** 2} v-23 M${-48 + 98 * t + 18 * t ** 2} ${12 - 66 * t + 47 * t ** 2} v-23`}
            stroke={c.wood}
            strokeWidth={4}
          />
        ))}
        <path d="M-48 -11 Q1 -44 68 -30" fill="none" stroke={c.woodDark} strokeWidth={4} />
      </g>
      {(
        [
          [-65, 20],
          [57, 40],
          [-22, -56],
        ] as [number, number][]
      ).map(([x, y], i) => (
        <g key={i} stroke={c.leafDark} strokeWidth={3} strokeLinecap="round">
          <path d={`M${x} ${y} v-24 m0 18 l-7 -11 m7 7 l7 -13`} fill="none" />
          <path d={`M${x} ${y - 23} v-8`} stroke={c.woodDark} strokeWidth={5} />
        </g>
      ))}
    </g>
  );
}

function ExtraBed({
  x,
  y,
  purpose,
}: {
  x: number;
  y: number;
  purpose: "seedlings" | "pollinator-garden";
}) {
  const isFlowerGarden = purpose === "pollinator-garden";
  const soilId = `extra-bed-soil-${purpose}`;
  const contactId = `extra-bed-contact-${purpose}`;
  const insetId = `extra-bed-inset-${purpose}`;

  return (
    <g data-scenery="additional-bed" data-purpose={purpose} transform={`translate(${x} ${y})`}>
      <polygon
        data-scenery-shadow="additional-bed"
        points="-101,-8 18,-67 116,-20 -4,40"
        fill={c.shadow}
        opacity={0.18}
        filter="url(#farm-environment-contact-shadow)"
        transform="translate(2 10)"
      />
      <polygon
        data-scenery-surface="additional-bed-top"
        points="-101,-15 18,-74 116,-27 -4,33"
        fill={c.woodLight}
      />
      <polygon points="-101,-15 -4,33 -4,45 -101,-3" fill={c.wood} />
      <polygon points="-4,33 116,-27 116,-15 -4,45" fill={c.woodDark} />
      <defs>
        <clipPath id={insetId}>
          <polygon points="-87,-15 18,-66 102,-27 -4,24" />
        </clipPath>
        <radialGradient id={soilId} cx="42%" cy="38%" r="72%">
          <stop offset="0%" stopColor="var(--farm-soil-light)" stopOpacity={0.35} />
          <stop offset="65%" stopColor={c.soil} stopOpacity={0} />
          <stop offset="100%" stopColor={c.ink} stopOpacity={0.22} />
        </radialGradient>
        <radialGradient id={contactId}>
          <stop offset="0%" stopColor={c.ink} stopOpacity={0.3} />
          <stop offset="55%" stopColor={c.ink} stopOpacity={0.12} />
          <stop offset="100%" stopColor={c.ink} stopOpacity={0} />
        </radialGradient>
      </defs>
      <g data-extra-bed-soil clipPath={`url(#${insetId})`}>
        <polygon data-bed-soil-base points="-87,-15 18,-66 102,-27 -4,24" fill={c.soil} />
        <polygon
          data-bed-soil-volume
          points="-87,-15 18,-66 102,-27 -4,24"
          fill={`url(#${soilId})`}
        />
        <g data-bed-wall-contact fill="none" stroke={c.ink} strokeLinejoin="round">
          <path d="M-87 -15 L18 -66 L102 -27 L-4 24Z" strokeWidth={8} opacity={0.08} />
          <path d="M-87 -15 L18 -66 L102 -27 L-4 24Z" strokeWidth={3} opacity={0.2} />
        </g>
        {[0, 1, 2].map((row) => (
          <g key={row} data-bed-furrow fill="none" strokeLinecap="round">
            <path
              d={`M${-68 + row * 27} ${-23 + row * 13} q43 -19 88 -43`}
              stroke={c.ink}
              strokeWidth={7}
              opacity={0.08}
            />
            <path
              d={`M${-68 + row * 27} ${-23 + row * 13} q43 -19 88 -43`}
              stroke={c.ink}
              strokeWidth={2.5}
              opacity={0.22}
            />
            <path
              d={`M${-68 + row * 27} ${-25 + row * 13} q43 -19 88 -43`}
              stroke="var(--farm-soil-light)"
              strokeWidth={1.5}
              opacity={0.3}
            />
          </g>
        ))}
      </g>

      {[0, 1, 2].map((row) => (
        <g key={row}>
          {[0, 1, 2, 3].map((col) => {
            const px = (isFlowerGarden ? -59 : -61) + row * 27 + col * 23;
            const py = -24 + row * 13 - col * 11;
            if (isFlowerGarden) {
              const height = 10 + ((row + col) % 2) * 4;
              return (
                <g key={col} data-bed-plant transform={`translate(${px} ${py})`}>
                  <ellipse
                    data-bed-plant-contact
                    cy={3}
                    rx={7}
                    ry={3}
                    fill={`url(#${contactId})`}
                  />
                  <path
                    d={`M0 1 Q-2 -${height / 2} 0 -${height}`}
                    stroke={c.leafDark}
                    strokeWidth={2}
                    fill="none"
                  />
                  <path d="M0 -5 Q-10 -12 -8 -5 Q-4 0 0 -3Z" fill={c.leaf} />
                  <path d="M0 -8 Q8 -15 9 -8 Q6 -3 0 -5Z" fill={c.leafLight} />
                  <g transform={`translate(0 -${height})`}>
                    <circle r={4.5} fill={c.fruit} />
                    <circle cy={-5} r={3.2} fill={c.fruit} />
                    <circle cx={5} cy={-1} r={3.2} fill={c.fruit} />
                    <circle cx={3} cy={4} r={3.2} fill={c.fruit} />
                    <circle cx={-4} cy={3} r={3.2} fill={c.fruit} />
                    <circle r={2} fill={c.cream} />
                  </g>
                </g>
              );
            }
            return (
              <g key={col} data-bed-plant transform={`translate(${px} ${py})`}>
                <ellipse data-bed-plant-contact cy={2} rx={7} ry={3} fill={`url(#${contactId})`} />
                <path d="M0 1 C-2 -8 -9 -12 -7 -18 C0 -17 3 -11 1 -5Z" fill={c.leaf} />
                <path d="M1 1 C3 -8 10 -11 9 -17 C3 -17 -1 -10 0 -5Z" fill={c.leafLight} />
                <path d="M0 0 L1 -15" stroke={c.leafDark} strokeWidth={1.5} />
              </g>
            );
          })}
        </g>
      ))}

      <g data-bed-sign transform="translate(43 -13)">
        <path d="M0 0 L0 22" stroke={c.woodDark} strokeWidth={3} />
        <path
          d="M-13 -23 L20 -39 L36 -31 L3 -15Z"
          fill={c.woodLight}
          stroke={c.wood}
          strokeWidth={1}
        />
        <text
          x={11}
          y={-26}
          textAnchor="middle"
          fontSize={7}
          fontWeight={700}
          letterSpacing={0.45}
          fill={c.ink}
          transform="rotate(-26 11 -26)"
        >
          {isFlowerGarden ? "ЦВЕТНИК" : "РАССАДА"}
        </text>
      </g>
    </g>
  );
}

export function FarmEnvironment({ layer }: { layer: "background" | "foreground" }) {
  if (layer === "foreground")
    return (
      <g aria-hidden="true" pointerEvents="none">
        <ExtraBed x={283} y={538} purpose="seedlings" />
        <ExtraBed x={524} y={587} purpose="pollinator-garden" />
        <g data-scenery="orchard">
          <Tree x={755} y={529} fruit />
          <Tree x={119} y={584} scale={0.72} fruit />
        </g>
      </g>
    );
  return (
    <g aria-hidden="true" pointerEvents="none">
      <defs>
        <filter id="farm-environment-contact-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" />
        </filter>
      </defs>
      <path
        data-scenery="winding-path"
        d="M161 95 C110 144 168 178 151 218 S75 270 103 316 S187 425 275 444 S460 461 649 409 S777 373 822 349 M105 324 C72 346 34 369 -42 399 M274 444 C252 499 382 499 375 545 S381 620 420 666 M624 63 C680 111 706 164 739 220"
        fill="none"
        stroke={c.grassLight}
        strokeWidth={38}
        strokeLinecap="round"
      />
      <path
        d="M161 95 C110 144 168 178 151 218 S75 270 103 316 S187 425 275 444 S460 461 649 409 S777 373 822 349 M105 324 C72 346 34 369 -42 399 M274 444 C252 499 382 499 375 545 S381 620 420 666 M624 63 C680 111 706 164 739 220"
        fill="none"
        stroke={c.path}
        strokeWidth={27}
        strokeLinecap="round"
      />
      <path
        d="M148 154 l10 6 M117 278 l12 4 M195 419 l9 -5 M413 446 l11 3 M706 399 l9 -6 M367 570 l10 4"
        stroke={c.stone}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <g data-scenery="orchard">
        <Tree x={23} y={206} scale={0.85} fruit />
        <Tree x={808} y={111} scale={0.92} />
        <Tree x={363} y={29} scale={0.6} fruit />
      </g>
      <Building />
      <Building barn />
      <Pen />
      <Pond />
      <g data-scenery="meadow">
        <MeadowPatch x={84} y={477} scale={0.78} phaseOffsetMs={0} />
        <MeadowPatch x={515} y={124} scale={0.68} phaseOffsetMs={-1200} />
        <MeadowPatch x={690} y={520} scale={0.86} phaseOffsetMs={-2600} />
        <MeadowPatch x={818} y={170} scale={0.72} phaseOffsetMs={-4000} />
      </g>
      {[
        [292, 113],
        [444, 62],
        [682, 119],
        [97, 483],
        [640, 579],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <ellipse rx={18} ry={7} fill={c.leafDark} opacity={0.2} />
          <circle cx={-8} cy={-7} r={10} fill={c.leaf} />
          <circle cx={5} cy={-9} r={12} fill={c.leafLight} />
          <circle cx={15} cy={-3} r={8} fill={c.leaf} />
        </g>
      ))}
    </g>
  );
}

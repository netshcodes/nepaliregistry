"use client";

import { motion, type MotionValue } from "framer-motion";
import type { CSSProperties } from "react";

type Key = [x: number, y: number];

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Midpoint displacement between surveyed key points, so named summits stay where they are. */
function ridge(keys: Key[], seed: number, rough: number, passes = 4) {
  const r = rng(seed);
  let pts = keys;
  for (let pass = 0; pass < passes; pass++) {
    const amp = rough / 2 ** pass;
    const next: Key[] = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i - 1];
      const [x2, y2] = pts[i];
      next.push([(x1 + x2) / 2, (y1 + y2) / 2 + (r() - 0.5) * amp], pts[i]);
    }
    pts = next;
  }
  const line = `M${pts.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join("L")}`;
  return { line, fill: `${line}L1600 404L0 404Z` };
}

/** West to east, as on a map of Nepal. Heights are scaled, not surveyed. */
const PEAKS = [
  { x: 300, y: 118, en: "Dhaulagiri", ne: "धौलागिरि", m: "8167" },
  { x: 452, y: 128, en: "Annapurna", ne: "अन्नपूर्ण", m: "8091" },
  { x: 640, y: 120, en: "Manaslu", ne: "मनास्लु", m: "8163" },
  { x: 1120, y: 70, en: "Sagarmatha", ne: "सगरमाथा", m: "8849" },
  { x: 1262, y: 96, en: "Makalu", ne: "मकालु", m: "8485" },
  { x: 1468, y: 88, en: "Kangchenjunga", ne: "कञ्चनजङ्घा", m: "8586" },
];

const FAR = ridge(
  [
    [0, 230],
    [150, 196],
    [300, 118],
    [372, 190],
    [452, 128],
    [540, 200],
    [640, 120],
    [760, 196],
    [880, 160],
    [980, 186],
    [1060, 128],
    [1120, 70],
    [1190, 150],
    [1262, 96],
    [1350, 170],
    [1468, 88],
    [1600, 184],
  ],
  11,
  34,
);
const MID = ridge(
  [
    [0, 262],
    [180, 236],
    [360, 270],
    [520, 228],
    [700, 276],
    [900, 232],
    [1080, 268],
    [1240, 226],
    [1420, 262],
    [1600, 236],
  ],
  29,
  40,
);
const NEAR = ridge(
  [
    [0, 330],
    [200, 300],
    [420, 336],
    [640, 296],
    [860, 334],
    [1080, 302],
    [1300, 338],
    [1460, 306],
    [1600, 326],
  ],
  47,
  12,
);

export function Ridgeline({
  far,
  mid,
}: {
  far: MotionValue<number>;
  mid: MotionValue<number>;
}) {
  return (
    <svg
      className="pointer-events-none absolute inset-x-0 -bottom-[2px] aspect-[4/1] min-h-[220px] w-full"
      viewBox="0 0 1600 400"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="ridge-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#25346a" />
          <stop offset="0.7" stopColor="#0f1836" />
        </linearGradient>
        <linearGradient id="ridge-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#16214a" />
          <stop offset="0.6" stopColor="#0b132b" />
        </linearGradient>
      </defs>

      <motion.g style={{ y: far }}>
        <g className="ridge-rise" style={{ "--i": 0 } as CSSProperties}>
          <path d={FAR.fill} fill="url(#ridge-far)" />
          <path
            d={FAR.line}
            fill="none"
            stroke="#f4f1ea"
            strokeOpacity="0.28"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
          <g className="hidden md:inline">
            {PEAKS.map((p, i) => {
              const end = i === PEAKS.length - 1;
              const x = end ? p.x - 7 : p.x + 7;
              return (
                <g
                  key={p.en}
                  className="peak-label"
                  style={{ "--i": i } as CSSProperties}
                >
                  <line
                    x1={p.x}
                    y1={p.y - 6}
                    x2={p.x}
                    y2={p.y - 40}
                    stroke="#b8924a"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />
                  <circle cx={p.x} cy={p.y} r="2.6" fill="#b8924a" />
                  <text
                    x={x}
                    y={p.y - 32}
                    textAnchor={end ? "end" : "start"}
                    fill="#d9bd85"
                    fontSize="11"
                    fontFamily="var(--font-mono)"
                    letterSpacing="1.4"
                  >
                    {p.en.toUpperCase()} {p.m}
                  </text>
                  <text
                    x={x}
                    y={p.y - 18}
                    textAnchor={end ? "end" : "start"}
                    fill="#f4f1ea"
                    fillOpacity="0.55"
                    fontSize="11.5"
                    fontFamily="var(--font-deva-display)"
                  >
                    {p.ne}
                  </text>
                </g>
              );
            })}
          </g>
        </g>
      </motion.g>

      <motion.g style={{ y: mid }}>
        <g className="ridge-rise" style={{ "--i": 1 } as CSSProperties}>
          <path d={MID.fill} fill="url(#ridge-mid)" />
          <path
            d={MID.line}
            fill="none"
            stroke="#b8924a"
            strokeOpacity="0.35"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      </motion.g>

      <g className="ridge-rise" style={{ "--i": 2 } as CSSProperties}>
        <path d={NEAR.fill} className="fill-canvas" />
      </g>
    </svg>
  );
}

const EDGE = ridge(
  [
    [0, 300],
    [160, 250],
    [330, 300],
    [520, 210],
    [700, 280],
    [880, 236],
    [1040, 296],
    [1230, 190],
    [1400, 270],
    [1600, 230],
  ],
  83,
  30,
);

/** The night band's skyline where it rises out of the page. */
export function RidgeEdge({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 180 1600 222"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d={EDGE.fill} className="fill-night" />
      <path
        d={EDGE.line}
        fill="none"
        stroke="#b8924a"
        strokeOpacity="0.45"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

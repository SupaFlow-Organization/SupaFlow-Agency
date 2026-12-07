import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import {
  motion,
  animate,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { Compass, MousePointer2, PenTool, Rocket, Sparkles } from 'lucide-react';

// ─── Isometric 2:1 projection geometry ───
const ISO_X = 0.866;
const ISO_Y = 0.5;
const CX = 500;
const CY = 500;
const ARTBOARD = 1000;
const RING_FLATTEN = 0.57;
const RING_RX = [400, 530] as const;

const ACCENT = '#FF1F8F';
const ACCENT_ALT = '#FF6B35';

type Slab = { half: number; radius: number; top: number; depth: number };
type Point = [number, number];

const BASE: Slab = { half: 168, radius: 40, top: 475, depth: 34 };
const SEAM_GAP = 9;
const MID: Slab = { half: 151, radius: 36, top: BASE.top - SEAM_GAP - 28, depth: 28 };
const CAP: Slab = { half: 101, radius: 28, top: MID.top - 14, depth: 14 };

const round = (n: number) => Math.round(n * 100) / 100;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

const project = (x: number, y: number, cx = CX, cy = CY): Point => [
  cx + (x - y) * ISO_X,
  cy + (x + y) * ISO_Y,
];

const footprint = (half: number, radius: number, steps = 14): Point[] => {
  const r = Math.min(radius, half);
  const c = half - r;
  const corners: [number, number, number][] = [
    [c, c, 0],
    [-c, c, 90],
    [-c, -c, 180],
    [c, -c, 270],
  ];
  const pts: Point[] = [];
  for (const [ox, oy, start] of corners) {
    for (let i = 0; i <= steps; i++) {
      const a = ((start + (90 * i) / steps) * Math.PI) / 180;
      pts.push([ox + r * Math.cos(a), oy + r * Math.sin(a)]);
    }
  }
  return pts;
};

const toPath = (pts: Point[]) =>
  `M${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`;

const topPath = (slab: Slab, inset = 0, cx = CX, dy = 0) => {
  const half = slab.half - inset;
  const radius = Math.max(slab.radius - inset, 1);
  return toPath(footprint(half, radius).map(([x, y]) => project(x, y, cx, slab.top + dy)));
};

const hull = (points: Point[]): Point[] => {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Point, a: Point, b: Point) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const build = (list: Point[]) => {
    const out: Point[] = [];
    for (const p of list) {
      while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop();
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...build(pts), ...build([...pts].reverse())];
};

const bodyPath = (slab: Slab, inset = 0) => {
  const half = slab.half - inset;
  const radius = Math.max(slab.radius - inset, 1);
  const outline = footprint(half, radius);
  const upper = outline.map(([x, y]) => project(x, y, CX, slab.top));
  const lower = outline.map(([x, y]) => project(x, y, CX, slab.top + slab.depth));
  return toPath(hull([...upper, ...lower]));
};

const facePoint = (slab: Slab, side: 'left' | 'right', u: number, v: number): Point => {
  const { half, top, depth } = slab;
  const [x, y] =
    side === 'left'
      ? project(-half + 2 * half * u, half, CX, top)
      : project(half, half - 2 * half * u, CX, top);
  return [x, y + depth * v];
};

const FACE_MATRIX = {
  left: `${ISO_X} ${ISO_Y} 0 1`,
  right: `${ISO_X} ${-ISO_Y} 0 1`,
  top: `${ISO_X} ${ISO_Y} ${-ISO_X} ${ISO_Y}`,
};

const ringPoint = (rx: number, angleDeg: number): Point => {
  const a = (angleDeg * Math.PI) / 180;
  return [round(CX + rx * Math.cos(a)), round(CY + rx * RING_FLATTEN * Math.sin(a))];
};

const ringPath = (rx: number) => {
  const ry = rx * RING_FLATTEN;
  return `M${CX + rx} ${CY}A${rx} ${ry} 0 1 1 ${CX - rx} ${CY}A${rx} ${ry} 0 1 1 ${CX + rx} ${CY}Z`;
};

// ─── SupaFlow 5-day launch stages (bottom plate → top plate) ───
const STAGES = [
  { title: 'Strategy Call', items: ['Day 1', 'Scope', 'Fixed Price'], icon: 'strategy', side: 'right' },
  { title: 'Conversion Design', items: ['Day 2', 'Layout', 'Brand Trust'], icon: 'design', side: 'left' },
  { title: 'SupaFlow Engine', items: ['Days 3 & 4', 'React', 'Motion'], side: 'right', main: true },
  { title: 'Craft & Speed', items: ['QA', 'SEO', 'Responsive'], icon: 'polish', side: 'left' },
  { title: 'Live Launch', items: ['Day 5', 'Analytics', 'Full Ownership'], icon: 'launch', side: 'right' },
] as const;

type Stage = (typeof STAGES)[number];
const isMain = (s: Stage) => 'main' in s && s.main;

const STAGE_ICONS = {
  strategy: Compass,
  design: PenTool,
  polish: Sparkles,
  launch: Rocket,
};

const EXPLODE = {
  spring: { stiffness: 110, damping: 25, mass: 1 },
  gap: 94,
  aiLift: 12,
  topPlateY: 230,
  stagger: 0.05,
  scales: [0.63, 0.62, 0.7, 1.07, 1.06],
};

const STAGE_CARDS = {
  left: { edge: -5, width: 35 },
  right: { edge: -5, width: 35 },
  restInset: 10,
  outward: 2,
  beadSeconds: 1.6,
};

const PLATE_SLABS: Slab[] = [
  { ...BASE, top: BASE.top + 17, depth: 17 },
  { ...BASE, top: BASE.top, depth: 17 },
  MID,
  { ...CAP, top: CAP.top + 7, depth: 7 },
  { ...CAP, top: CAP.top, depth: 7 },
];

const AI_PLATE = 2;
const TARGET_TOPS = PLATE_SLABS.map(
  (_, i) => EXPLODE.topPlateY + (PLATE_SLABS.length - 1 - i) * EXPLODE.gap - (i === AI_PLATE ? EXPLODE.aiLift : 0)
);
const TRAVEL = PLATE_SLABS.map((slab, i) => TARGET_TOPS[i] - slab.top);

const plateProgress = (i: number, p: number) => {
  const delay = Math.abs(i - AI_PLATE) * EXPLODE.stagger;
  return clamp((p - delay) / (1 - delay));
};
const plateY = (i: number, p: number) => TRAVEL[i] * plateProgress(i, p);
const plateScale = (i: number, p: number) => 1 + (EXPLODE.scales[i] - 1) * plateProgress(i, p);

const tipOffset = (i: number) => {
  const { half, radius } = PLATE_SLABS[i];
  return 0.866 * (2 * half - 0.586 * radius) * EXPLODE.scales[i];
};
const tipX = (i: number, side: 'left' | 'right') => CX + (side === 'right' ? 1 : -1) * tipOffset(i);
const cornerY = (i: number) => TARGET_TOPS[i] + PLATE_SLABS[i].depth / 2;

// ─── SupaFlow bolt path (from public/favicon.svg, centered at 0,0) ───
const BOLT_PATH =
  'M25.946 44.938c-.664.845-2.021.375-2.021-.698V33.937a2.26 2.26 0 0 0-2.262-2.262H10.287c-.92 0-1.456-1.04-.92-1.788l7.48-10.471c1.07-1.497 0-3.578-1.842-3.578H1.237c-.92 0-1.456-1.04-.92-1.788L10.013.474c.214-.297.556-.474.92-.474h28.894c.92 0 1.456 1.04.92 1.788l-7.48 10.471c-1.07 1.498 0 3.579 1.842 3.579h11.377c.943 0 1.473 1.088.89 1.83L25.947 44.94z';

const BOLT_SIDE = ['#9D174D', '#BE185D', '#DB2777', '#EC4899', '#F43F5E', '#FF1F8F'];

const CoreBolt = ({ x, y, prefix }: { x: number; y: number; prefix: string }) => {
  const plane = (lift: number) =>
    `translate(${x} ${y - lift}) matrix(${FACE_MATRIX.top} 0 0) scale(1.65) translate(-24 -23)`;

  return (
    <g>
      <g transform={`${plane(0)} translate(2.5 2.5)`} opacity="0.24" filter={`url(#${prefix}-blur-sm)`}>
        <path d={BOLT_PATH} fill="#5B5866" />
      </g>
      {BOLT_SIDE.map((fill, k) => (
        <g key={fill} transform={plane(k)}>
          <path d={BOLT_PATH} fill={fill} />
        </g>
      ))}
      <g transform={plane(BOLT_SIDE.length)}>
        <path d={BOLT_PATH} fill={`url(#${prefix}-bolt-top)`} stroke="#FFD6E7" strokeWidth="0.7" />
      </g>
    </g>
  );
};

// ─── Isometric slab primitives ───
const FaceMark = ({
  slab,
  side,
  u,
  v,
  w,
  h,
  fill,
  glow,
  blurId,
}: {
  slab: Slab;
  side: 'left' | 'right';
  u: number;
  v: number;
  w: number;
  h: number;
  fill: string;
  glow?: boolean;
  blurId?: string;
}) => {
  const [x, y] = facePoint(slab, side, u, v);
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) matrix(${FACE_MATRIX[side]} 0 0)`}>
      {glow && blurId && (
        <rect
          x={-w / 2 - 2}
          y={-h / 2 - 3}
          width={w + 4}
          height={h + 6}
          rx={h}
          fill={fill}
          filter={`url(#${blurId})`}
          opacity="0.75"
        />
      )}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={fill} />
    </g>
  );
};

const PanelLine = ({ slab, side, v }: { slab: Slab; side: 'left' | 'right'; v: number }) => {
  const [x1, y1] = facePoint(slab, side, 0.14, v);
  const [x2, y2] = facePoint(slab, side, 0.86, v);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#B8B6C2" strokeWidth="0.9" opacity="0.55" />;
};

const Fastener = ({ slab, x, y, holeId }: { slab: Slab; x: number; y: number; holeId: string }) => {
  const [px, py] = project(x, y, CX, slab.top);
  return (
    <g transform={`translate(${px.toFixed(2)} ${py.toFixed(2)}) matrix(${FACE_MATRIX.top} 0 0)`}>
      <circle r="6.5" fill={`url(#${holeId})`} stroke="#D1CFD9" strokeWidth="1" />
    </g>
  );
};

const SlabBody = ({ slab, prefix }: { slab: Slab; prefix: string }) => (
  <g>
    <path d={bodyPath(slab)} fill={`url(#${prefix}-side)`} />
    <path d={bodyPath(slab)} fill={`url(#${prefix}-side-shade)`} />
    <path d={bodyPath(slab)} fill="none" stroke="#D5D4DD" strokeWidth="1" opacity="0.85" />
  </g>
);

const SlabTop = ({ slab, groove, prefix }: { slab: Slab; groove?: number; prefix: string }) => (
  <g>
    <path d={topPath(slab)} fill={`url(#${prefix}-bevel)`} stroke="#E1E0E8" strokeWidth="1" />
    <path d={topPath(slab, 4.5)} fill={`url(#${prefix}-top)`} stroke="#fff" strokeWidth="1" />
    {groove !== undefined && <path d={topPath(slab, groove)} fill="none" stroke="#DFDEE6" strokeWidth="1.2" />}
  </g>
);

const CoreDefs = ({ prefix }: { prefix: string }) => (
  <defs>
    <linearGradient id={`${prefix}-side`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#F5F5F7" />
      <stop offset="0.46" stopColor="#ECECEF" />
      <stop offset="0.5" stopColor="#DFDFE5" />
      <stop offset="1" stopColor="#E6E6EB" />
    </linearGradient>
    <linearGradient id={`${prefix}-side-shade`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.45" stopColor="#6B7280" stopOpacity="0" />
      <stop offset="1" stopColor="#6B7280" stopOpacity="0.14" />
    </linearGradient>
    <linearGradient id={`${prefix}-bevel`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFFFFF" />
      <stop offset="1" stopColor="#E6E6EC" />
    </linearGradient>
    <linearGradient id={`${prefix}-top`} x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0" stopColor="#FFFFFF" />
      <stop offset="1" stopColor="#F3F3F6" />
    </linearGradient>
    <linearGradient id={`${prefix}-inlay`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#EFEFF3" />
      <stop offset="1" stopColor="#FFFFFF" />
    </linearGradient>
    <linearGradient id={`${prefix}-seam`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#FF9EC9" />
      <stop offset="0.5" stopColor={ACCENT} />
      <stop offset="1" stopColor={ACCENT_ALT} />
    </linearGradient>
    <linearGradient id={`${prefix}-slot`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#52525B" />
      <stop offset="1" stopColor="#8B8B99" />
    </linearGradient>
    <linearGradient id={`${prefix}-bolt-top`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FF85B8" />
      <stop offset="0.55" stopColor={ACCENT} />
      <stop offset="1" stopColor={ACCENT_ALT} />
    </linearGradient>
    <radialGradient id={`${prefix}-hole`} cx="0.5" cy="0.4" r="0.7">
      <stop offset="0" stopColor="#DCDCE4" />
      <stop offset="1" stopColor="#F5F5F7" />
    </radialGradient>
    <filter id={`${prefix}-blur-sm`} x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="3.5" />
    </filter>
    <filter id={`${prefix}-blur-glow`} x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="9" />
    </filter>
    <filter id={`${prefix}-blur-spill`} x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="18" />
    </filter>
  </defs>
);

const PlateNumber = ({ slab, n, main = false }: { slab: Slab; n: number; main?: boolean }) => {
  const k = slab.half * 0.56;
  const [x, y] = project(k, k, CX, slab.top);
  const plane = `matrix(${FACE_MATRIX.top} 0 0) rotate(-45)`;
  const label = String(n).padStart(2, '0');
  const textProps = {
    textAnchor: 'middle' as const,
    dominantBaseline: 'central' as const,
    fontSize: 24,
    fontWeight: 600,
    letterSpacing: 2.5,
  };
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`} aria-hidden="true">
      <text {...textProps} transform={`translate(0 0.9) ${plane}`} fill="#FFFFFF" opacity="0.95">
        {label}
      </text>
      <text {...textProps} transform={plane} fill={main ? ACCENT : '#B8B6C4'}>
        {label}
      </text>
    </g>
  );
};

// ─── Resting & Exploded 3D Core ───
const CoreResting = ({ prefix }: { prefix: string }) => {
  const seam: Slab = { half: MID.half - 2, radius: MID.radius - 2, top: MID.top + MID.depth - 1, depth: SEAM_GAP + 1 };
  const spillDy = BASE.top - MID.top;
  return (
    <svg viewBox="0 0 1000 1000" role="img" aria-label="SupaFlow 5-day launch engine" className="absolute inset-0 size-full overflow-visible">
      <CoreDefs prefix={prefix} />
      <SlabBody slab={BASE} prefix={prefix} />
      <SlabTop slab={BASE} groove={10} prefix={prefix} />
      <PanelLine slab={BASE} side="left" v={0.3} />
      <PanelLine slab={BASE} side="right" v={0.3} />
      {[0.5, 0.58, 0.66].map((u) => (
        <FaceMark key={`r-${u}`} slab={BASE} side="right" u={u} v={0.62} w={4.5} h={4.5} fill={`url(#${prefix}-slot)`} />
      ))}
      {[0.32, 0.4].map((u) => (
        <FaceMark key={`l-${u}`} slab={BASE} side="left" u={u} v={0.62} w={4.5} h={4.5} fill={`url(#${prefix}-slot)`} />
      ))}

      <g className="hero-seam-pulse">
        <path d={topPath(MID, 4, CX, spillDy)} fill={ACCENT} opacity="0.22" filter={`url(#${prefix}-blur-spill)`} />
        <path d={bodyPath(seam)} fill={ACCENT} opacity="0.55" filter={`url(#${prefix}-blur-glow)`} />
      </g>
      <path d={bodyPath(seam)} fill={`url(#${prefix}-seam)`} />

      <SlabBody slab={MID} prefix={prefix} />
      <SlabTop slab={MID} groove={11} prefix={prefix} />
      <PanelLine slab={MID} side="left" v={0.78} />
      <PanelLine slab={MID} side="right" v={0.78} />
      <FaceMark slab={MID} side="left" u={0.62} v={0.42} w={34} h={7.5} fill={`url(#${prefix}-slot)`} />
      <FaceMark slab={MID} side="left" u={0.34} v={0.42} w={5} h={5} fill={`url(#${prefix}-slot)`} />
      <FaceMark slab={MID} side="left" u={0.42} v={0.42} w={5} h={5} fill={`url(#${prefix}-slot)`} />
      <FaceMark slab={MID} side="right" u={0.44} v={0.42} w={5} h={5} fill={`url(#${prefix}-slot)`} />
      <FaceMark slab={MID} side="right" u={0.52} v={0.42} w={5} h={5} fill={`url(#${prefix}-slot)`} />
      <FaceMark slab={MID} side="right" u={0.68} v={0.42} w={22} h={4.5} fill={`url(#${prefix}-slot)`} />
      <g className="hero-seam-pulse">
        <FaceMark slab={MID} side="left" u={0.2} v={0.42} w={7} h={2.6} fill={ACCENT} glow blurId={`${prefix}-blur-sm`} />
      </g>
      <Fastener slab={MID} x={0} y={-MID.half + 28} holeId={`${prefix}-hole`} />
      <Fastener slab={MID} x={-MID.half + 28} y={0} holeId={`${prefix}-hole`} />
      <Fastener slab={MID} x={MID.half - 28} y={0} holeId={`${prefix}-hole`} />
      <Fastener slab={MID} x={0} y={MID.half - 28} holeId={`${prefix}-hole`} />

      <SlabBody slab={CAP} prefix={prefix} />
      <SlabTop slab={CAP} prefix={prefix} />
      <path d={topPath(CAP, 19)} fill={`url(#${prefix}-inlay)`} stroke="#DCDCE5" strokeWidth="1.2" />
      <path d={topPath(CAP, 20.5)} fill="none" stroke="#fff" strokeWidth="1" opacity="0.9" />
      <CoreBolt x={CX} y={CAP.top} prefix={prefix} />
    </svg>
  );
};

const SKIRT = [0, 4, 0, 10, 10];

const Plate = ({
  index,
  progress,
  prefix,
  children,
}: {
  index: number;
  progress: MotionValue<number>;
  prefix: string;
  children: ReactNode;
}) => {
  const y = useTransform(progress, (v) => plateY(index, v));
  const scale = useTransform(progress, (v) => plateScale(index, v));
  const apart = useTransform(progress, (v) => plateProgress(index, v));
  const shadow = useTransform(apart, (v) => v * 0.16);
  const slab = PLATE_SLABS[index];
  const skirt = SKIRT[index];

  return (
    <motion.g style={{ y, scale }}>
      {index > 0 && (
        <motion.path
          d={topPath(slab, -6, CX, slab.depth + 34)}
          fill="#6B7280"
          filter={`url(#${prefix}-blur-spill)`}
          style={{ opacity: shadow }}
        />
      )}
      {skirt > 0 && (
        <motion.g style={{ opacity: apart }}>
          <SlabBody slab={{ ...slab, top: slab.top + slab.depth - 1, depth: skirt + 1 }} prefix={prefix} />
        </motion.g>
      )}
      {children}
    </motion.g>
  );
};

const CoreExploded = ({ progress, prefix }: { progress: MotionValue<number>; prefix: string }) => {
  const strongGlow = useTransform(progress, (v) => clamp((v - 0.4) / 0.5) * 0.6);
  const on = useTransform(progress, (v) => clamp((v - 0.5) / 0.4));
  const rim = useTransform(on, (v) => v * 0.9);
  const halo = useTransform(on, (v) => v * 0.55);
  const spill = useTransform(halo, (v) => v * 0.35);

  const seam: Slab = { half: MID.half - 2, radius: MID.radius - 2, top: MID.top + MID.depth - 1, depth: SEAM_GAP + 1 };
  const inlay = (slab: Slab) => (
    <>
      <path d={topPath(slab, 19)} fill={`url(#${prefix}-inlay)`} stroke="#DCDCE5" strokeWidth="1.2" />
      <path d={topPath(slab, 20.5)} fill="none" stroke="#fff" strokeWidth="1" opacity="0.9" />
    </>
  );

  return (
    <svg viewBox="0 0 1000 1000" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
      <CoreDefs prefix={prefix} />
      <Plate index={0} progress={progress} prefix={prefix}>
        <SlabBody slab={PLATE_SLABS[0]} prefix={prefix} />
        <SlabTop slab={PLATE_SLABS[0]} groove={10} prefix={prefix} />
        <PlateNumber slab={PLATE_SLABS[0]} n={1} />
        {[0.5, 0.58, 0.66].map((u) => (
          <FaceMark key={`er-${u}`} slab={BASE} side="right" u={u} v={0.62} w={4.5} h={4.5} fill={`url(#${prefix}-slot)`} />
        ))}
      </Plate>

      <Plate index={1} progress={progress} prefix={prefix}>
        <SlabBody slab={PLATE_SLABS[1]} prefix={prefix} />
        <SlabTop slab={PLATE_SLABS[1]} groove={10} prefix={prefix} />
        <PlateNumber slab={PLATE_SLABS[1]} n={2} />
        <PanelLine slab={BASE} side="left" v={0.3} />
        <PanelLine slab={BASE} side="right" v={0.3} />
      </Plate>

      <Plate index={AI_PLATE} progress={progress} prefix={prefix}>
        <g className="hero-seam-pulse">
          <path d={topPath(MID, 4, CX, BASE.top - MID.top)} fill={ACCENT} opacity="0.24" filter={`url(#${prefix}-blur-spill)`} />
          <path d={bodyPath(seam)} fill={ACCENT} opacity="0.6" filter={`url(#${prefix}-blur-glow)`} />
        </g>
        <motion.path d={bodyPath(seam)} fill={ACCENT} filter={`url(#${prefix}-blur-glow)`} style={{ opacity: strongGlow }} />
        <path d={bodyPath(seam)} fill={`url(#${prefix}-seam)`} />
        <SlabBody slab={MID} prefix={prefix} />
        <SlabTop slab={MID} groove={11} prefix={prefix} />
        <PlateNumber slab={MID} n={3} main />
        <PanelLine slab={MID} side="left" v={0.78} />
        <PanelLine slab={MID} side="right" v={0.78} />
        <FaceMark slab={MID} side="left" u={0.62} v={0.42} w={34} h={7.5} fill={`url(#${prefix}-slot)`} />
        <Fastener slab={MID} x={0} y={-MID.half + 28} holeId={`${prefix}-hole`} />
        <Fastener slab={MID} x={-MID.half + 28} y={0} holeId={`${prefix}-hole`} />
        <Fastener slab={MID} x={MID.half - 28} y={0} holeId={`${prefix}-hole`} />
        <Fastener slab={MID} x={0} y={MID.half - 28} holeId={`${prefix}-hole`} />
        <g transform={`translate(${CX} ${MID.top}) matrix(${FACE_MATRIX.top} 0 0)`}>
          <motion.circle r="86" fill={ACCENT} filter={`url(#${prefix}-blur-spill)`} style={{ opacity: spill }} />
          <motion.circle r="56" fill="none" stroke={ACCENT} strokeWidth="1.4" style={{ opacity: rim }} />
          <motion.circle r="38" fill="none" stroke={ACCENT_ALT} strokeWidth="1" strokeDasharray="3 6" style={{ opacity: halo }} />
          <motion.circle r="9" fill={ACCENT} style={{ opacity: rim }} />
        </g>
      </Plate>

      <Plate index={3} progress={progress} prefix={prefix}>
        <SlabBody slab={PLATE_SLABS[3]} prefix={prefix} />
        <SlabTop slab={PLATE_SLABS[3]} prefix={prefix} />
        {inlay(PLATE_SLABS[3])}
        <PlateNumber slab={PLATE_SLABS[3]} n={4} />
      </Plate>

      <Plate index={4} progress={progress} prefix={prefix}>
        <SlabBody slab={PLATE_SLABS[4]} prefix={prefix} />
        <SlabTop slab={PLATE_SLABS[4]} prefix={prefix} />
        {inlay(CAP)}
        <CoreBolt x={CX} y={CAP.top} prefix={prefix} />
      </Plate>
    </svg>
  );
};

// ─── Orbiting glass beads ───
const ORBIT_NODES: { ring: 0 | 1; angle: number; size: number }[] = [
  { ring: 0, angle: 20, size: 7 },
  { ring: 0, angle: 110, size: 5.5 },
  { ring: 0, angle: 200, size: 8 },
  { ring: 0, angle: 290, size: 6 },
  { ring: 1, angle: 60, size: 6 },
  { ring: 1, angle: 132, size: 8 },
  { ring: 1, angle: 204, size: 5.5 },
  { ring: 1, angle: 276, size: 7 },
  { ring: 1, angle: 348, size: 6.5 },
];

const OrbitParticles = ({
  half,
  shouldAnimate,
  paused,
  prefix,
}: {
  half: 'back' | 'front';
  shouldAnimate: boolean;
  paused: boolean;
  prefix: string;
}) => {
  const ref = useRef<SVGSVGElement>(null);
  const clipId = `${prefix}-clip-${half}`;

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    if (paused) svg.pauseAnimations();
    else svg.unpauseAnimations();
  }, [paused]);

  return (
    <svg ref={ref} viewBox="0 0 1000 1000" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
      <defs>
        <clipPath id={clipId}>
          {half === 'back' ? (
            <rect x="-200" y="-200" width="1400" height={CY + 200} />
          ) : (
            <rect x="-200" y={CY} width="1400" height="700" />
          )}
        </clipPath>
        <linearGradient id={`${prefix}-bead-body`} x1="0.15" y1="0.1" x2="0.85" y2="0.95">
          <stop offset="0" stopColor="#FFE1EF" stopOpacity="0.92" />
          <stop offset="0.5" stopColor="#FF7EB8" stopOpacity="0.9" />
          <stop offset="1" stopColor={ACCENT_ALT} stopOpacity="0.95" />
        </linearGradient>
        <radialGradient id={`${prefix}-bead-halo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.5" stopColor={ACCENT} stopOpacity="0.14" />
          <stop offset="1" stopColor={ACCENT} stopOpacity="0" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {ORBIT_NODES.map((node, i) => {
          const rx = RING_RX[node.ring];
          const [x, y] = ringPoint(rx, node.angle);
          const dur = node.ring === 0 ? 70 : 95;
          const reverse = node.ring === 1;
          const start = node.angle / 360;
          const begin = -dur * (reverse ? 1 - start : start);
          return (
            <g key={i} transform={shouldAnimate ? undefined : `translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
              <circle r={node.size * 1.6} fill={`url(#${prefix}-bead-halo)`} />
              <circle r={node.size} fill={`url(#${prefix}-bead-body)`} />
              <circle
                cx={-node.size * 0.28}
                cy={-node.size * 0.32}
                r={Math.max(1.2, node.size * 0.28)}
                fill="#FFFFFF"
                opacity="0.9"
              />
              {shouldAnimate && (
                <animateMotion
                  dur={`${dur}s`}
                  begin={`${begin}s`}
                  repeatCount="indefinite"
                  path={ringPath(rx)}
                  {...(reverse && { keyPoints: '1;0', keyTimes: '0;1', calcMode: 'linear' })}
                />
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
};

// ─── Stage Connectors & Cards ───
const lineEnds = (plate: number, card: number, side: 'left' | 'right') => {
  const dir = side === 'right' ? 1 : -1;
  return { plateX: plate + dir * 7, nodeX: card - dir * 10 };
};

const StageConnector = ({
  plate,
  card,
  y,
  side,
  index,
  main,
  lit,
  active,
  progress,
}: {
  plate: number;
  card: number;
  y: number;
  side: 'left' | 'right';
  index: number;
  main: boolean;
  lit: boolean;
  active: boolean;
  progress: MotionValue<number>;
}) => {
  const show = useTransform(progress, [0.55, 0.9], [0, 1]);
  const t = useMotionValue(0);
  const { plateX, nodeX } = lineEnds(plate, card, side);
  const beadX = useTransform(t, (k) => nodeX + (plateX - nodeX) * k);
  const beadOpacity = useTransform([t, show], ([k, s]: number[]) => s * Math.sin(Math.PI * k));

  useEffect(() => {
    if (!active) return;
    const controls = animate(t, [0, 1], {
      duration: STAGE_CARDS.beadSeconds,
      ease: 'easeInOut',
      repeat: Infinity,
      repeatDelay: 1.4,
      delay: 0.4 + index * 0.2,
    });
    return () => {
      controls.stop();
      t.set(0);
    };
  }, [active, index, t]);

  return (
    <motion.svg
      aria-hidden="true"
      viewBox={`0 0 ${ARTBOARD} ${ARTBOARD}`}
      style={{ opacity: show }}
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      <line x1={plateX} x2={nodeX} y1={y} y2={y} stroke="#D1D5DB" strokeWidth="1" />
      <motion.line
        x1={plateX}
        x2={nodeX}
        y1={y}
        y2={y}
        stroke={ACCENT}
        strokeWidth="1.25"
        initial={false}
        animate={{ opacity: lit ? 0.9 : 0 }}
        transition={{ duration: 0.2 }}
      />
      <circle cx={plateX} cy={y} r="2.6" fill="#9CA3AF" />
      <motion.circle
        cx={nodeX}
        cy={y}
        r={main ? 10 : 8}
        fill={ACCENT}
        initial={false}
        animate={{ opacity: lit || main ? 0.22 : 0.12 }}
        transition={{ duration: 0.2 }}
      />
      <circle cx={nodeX} cy={y} r="3.6" fill={ACCENT} />
      <motion.circle cx={beadX} cy={y} r="2.6" fill={ACCENT} style={{ opacity: beadOpacity }} />
    </motion.svg>
  );
};

const StageCardBody = ({ index }: { index: number }) => {
  const stage = STAGES[index];
  const main = isMain(stage);
  const StageIcon = 'icon' in stage ? STAGE_ICONS[stage.icon] : null;

  return (
    <div className="grid grid-cols-[1.2em_minmax(0,1fr)] items-start gap-x-[0.42em]">
      <span className="col-start-1 row-start-1 flex h-[1.6em] items-center font-mono text-[0.78em] font-medium text-ink/45 tabular-nums">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div className="col-start-2 row-start-1 flex items-baseline justify-between gap-x-2 whitespace-nowrap">
        <p className="text-[1em] leading-[1.25] font-semibold tracking-tight text-ink">
          {stage.title}
        </p>
        {main && (
          <span className="font-mono text-[0.68em] font-semibold tracking-[0.12em] uppercase text-brand-pink">
            Core
          </span>
        )}
      </div>
      {StageIcon && (
        <span className="col-start-1 row-start-2 mt-[0.35em] flex h-[1.2em] items-center text-brand-pink">
          <StageIcon className="size-[1.15em]" strokeWidth={1.75} aria-hidden="true" />
        </span>
      )}
      <p className="col-start-2 row-start-2 mt-[0.35em] whitespace-nowrap text-[0.84em] leading-[1.4] text-ink/60">
        {stage.items.join(' · ')}
      </p>
    </div>
  );
};

const subscribeVisibility = (cb: () => void) => {
  document.addEventListener('visibilitychange', cb);
  return () => document.removeEventListener('visibilitychange', cb);
};
const getVisible = () => !document.hidden;
const getServerVisible = () => true;

// ─── Main Interactive 3D Core Visual ───
export default function HeroCoreVisual() {
  const uid = useId().replace(/[^\w-]/g, '');
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;

  const onScreen = useInView(visualRef, { initial: true, margin: '40px' });
  const pageVisible = useSyncExternalStore(subscribeVisibility, getVisible, getServerVisible);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, { stiffness: 55, damping: 18, mass: 0.9 });
  const y = useSpring(py, { stiffness: 55, damping: 18, mass: 0.9 });
  const rotateY = useTransform(x, (v) => v * 3.5);

  const target = useMotionValue(0);
  const progress = useSpring(target, reduce ? { duration: 0.01 } : EXPLODE.spring);

  const rotateX = useTransform([y, progress], ([v, p]: number[]) => v * -3.5 + p * 4);
  const restOpacity = useTransform(progress, [0, 0.04], [1, 0]);
  const explodedOpacity = useTransform(progress, [0, 0.03], [0, 1]);
  const shadowOpacity = useTransform(progress, [0, 1], [1, 0.55]);
  const orbitOpacity = useTransform(progress, [0, 0.6], [1, 0.15]);
  const hintOpacity = useTransform(progress, [0, 0.25], [1, 0]);

  const backdropX = useTransform(x, (v) => v * -5);
  const backdropY = useTransform(y, (v) => v * -5);
  const ringX = useTransform(x, (v) => v * 12);
  const ringY = useTransform(y, (v) => v * 12);

  const beadsPaused = open || !onScreen || !pageVisible;

  useEffect(() => {
    target.set(open ? 1 : 0);
  }, [open, target]);

  const canHoverDesktop = () =>
    typeof window !== 'undefined' &&
    window.innerWidth >= 1024 &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  useEffect(() => {
    if (!open) return;
    const handleOutsidePointerDown = (e: PointerEvent) => {
      if (visualRef.current && !visualRef.current.contains(e.target as Node)) {
        setOpen(false);
        setHovered(null);
      }
    };
    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => document.removeEventListener('pointerdown', handleOutsidePointerDown);
  }, [open]);

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse' || !canHoverDesktop()) return;
    const box = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - box.left) / box.width - 0.5) * 2);
    py.set(((e.clientY - box.top) / box.height - 0.5) * 2);
  };

  const handlePointerLeave = () => {
    px.set(0);
    py.set(0);
    if (canHoverDesktop()) {
      setOpen(false);
      setHovered(null);
    }
  };

  const handleCardHover = (index: number | null) => {
    setHovered(index);
    if (index !== null && !reduce && canHoverDesktop()) setOpen(true);
  };

  const handleCorePointerEnter = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && canHoverDesktop() && !reduce) setOpen(true);
  };

  const handleCoreClick = () => {
    setOpen((v) => !v);
  };

  const pct = (n: number) => `${(n / ARTBOARD) * 100}%`;

  return (
    <div className="w-full">
      <div
        ref={visualRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="@container relative mx-auto aspect-square w-full max-w-[325px] sm:max-w-[460px] lg:max-w-[520px] xl:max-w-[560px]"
      >
        <div className="absolute inset-0">
          {/* Soft white + brand glow behind the core */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[6%] rounded-full"
            style={{
              background:
                'radial-gradient(closest-side, rgba(255,255,255,0.92), rgba(255,31,143,0.06) 60%, transparent)',
            }}
          />

          {/* Subtle construction nodes */}
          <div className="hero-fade-edge absolute inset-0">
            <motion.div style={{ x: backdropX, y: backdropY }} className="pointer-events-none absolute inset-0">
              <svg viewBox="0 0 1000 1000" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
                <g stroke="#D4D4DC" strokeWidth="1" opacity="0.55">
                  <line x1={CX} y1="120" x2={CX} y2="880" />
                  <line x1="90" y1={CY} x2="910" y2={CY} />
                </g>
              </svg>
            </motion.div>
          </div>

          {/* Back half of orbital rings & beads */}
          <motion.div style={{ x: ringX, y: ringY }} className="pointer-events-none absolute inset-0">
            <motion.div style={{ opacity: orbitOpacity }} className="absolute inset-0">
              <svg viewBox="0 0 1000 1000" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
                <g fill="none" stroke="#D4D4DE" strokeWidth="1">
                  <ellipse cx={CX} cy={CY} rx={RING_RX[0]} ry={RING_RX[0] * RING_FLATTEN} opacity="0.85" />
                  <ellipse cx={CX} cy={CY} rx={RING_RX[1]} ry={RING_RX[1] * RING_FLATTEN} opacity="0.65" />
                </g>
              </svg>
              <OrbitParticles half="back" shouldAnimate={!reduce} paused={beadsPaused} prefix={`${uid}-b`} />
            </motion.div>
          </motion.div>

          {/* Ground contact shadow */}
          <motion.div style={{ opacity: shadowOpacity }} className="pointer-events-none absolute inset-0">
            <svg viewBox="0 0 1000 1000" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
              <defs>
                <filter id={`${uid}-sh-lg`} x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="24" />
                </filter>
              </defs>
              <path
                d={topPath({ ...BASE, top: BASE.top + BASE.depth + 30 }, -10)}
                fill="#71717A"
                opacity="0.18"
                filter={`url(#${uid}-sh-lg)`}
              />
            </svg>
          </motion.div>

          {/* Tilted & floating isometric stack + connectors */}
          <div className="pointer-events-none absolute inset-0 [perspective:1400px]">
            <motion.div style={{ rotateX, rotateY }} className="absolute inset-0">
              <div className="hero-float absolute inset-0">
                <motion.div style={{ opacity: restOpacity }} className="absolute inset-0">
                  <CoreResting prefix={`${uid}-rest`} />
                </motion.div>
                <motion.div style={{ opacity: explodedOpacity }} className="absolute inset-0">
                  <CoreExploded progress={progress} prefix={`${uid}-exp`} />
                </motion.div>

                <div className="pointer-events-none absolute inset-0">
                  {STAGES.map((stage, i) => {
                    const { edge, width } = STAGE_CARDS[stage.side];
                    const cardEdge = stage.side === 'left' ? (edge + width) * 10 : (100 - edge - width) * 10;
                    return (
                      <StageConnector
                        key={stage.title}
                        plate={tipX(i, stage.side)}
                        card={cardEdge}
                        y={cornerY(i)}
                        side={stage.side}
                        index={i}
                        main={isMain(stage)}
                        lit={hovered === i}
                        active={open && !reduce}
                        progress={progress}
                      />
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Front half of orbital beads */}
          <motion.div style={{ x: ringX, y: ringY }} className="pointer-events-none absolute inset-0">
            <motion.div style={{ opacity: orbitOpacity }} className="absolute inset-0">
              <OrbitParticles half="front" shouldAnimate={!reduce} paused={beadsPaused} prefix={`${uid}-f`} />
            </motion.div>
          </motion.div>

          {/* Exploded floating stage cards (all viewports) */}
          <div className="pointer-events-none absolute inset-0 [perspective:1400px]">
            <motion.div style={{ rotateX, rotateY }} className="absolute inset-0">
              <div className="hero-float absolute inset-0">
                <ul
                  aria-label="SupaFlow 5-day sprint stages"
                  aria-hidden={!open}
                  className="pointer-events-none absolute inset-0 m-0 list-none p-0 text-[clamp(6.4px,1.98cqw,12.2px)]"
                >
                  {STAGES.map((stage, i) => {
                    const { edge, width } = STAGE_CARDS[stage.side];
                    const left = stage.side === 'left' ? edge : 100 - edge - width;
                    const dir = stage.side === 'left' ? -1 : 1;
                    return (
                      <StageCardItem
                        key={stage.title}
                        index={i}
                        top={pct(cornerY(i))}
                        left={`${left}%`}
                        width={`${width}%`}
                        dir={dir}
                        progress={progress}
                        open={open}
                        lit={hovered === i}
                        onHover={handleCardHover}
                      />
                    );
                  })}
                </ul>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Quiet interaction hint */}
        <motion.p
          aria-hidden="true"
          style={{ opacity: hintOpacity }}
          className="pointer-events-none absolute top-[82%] sm:top-[84%] left-1/2 m-0 flex -translate-x-1/2 items-center gap-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-ink/55 whitespace-nowrap"
        >
          <MousePointer2 className="size-3.5 text-brand-pink" strokeWidth={1.8} />
          <span className="hidden lg:inline [@media(hover:none)]:hidden">Hover core to inspect 5-day engine</span>
          <span className="lg:hidden [@media(hover:none)]:inline">Tap core to inspect 5-day engine</span>
        </motion.p>

        <button
          type="button"
          aria-expanded={open}
          aria-label="Inspect how SupaFlow launches in 5 days"
          onPointerEnter={handleCorePointerEnter}
          onClick={handleCoreClick}
          className="absolute top-[28%] left-[22%] h-[44%] w-[56%] cursor-pointer rounded-[3rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-pink"
        />
      </div>
    </div>
  );
}

function StageCardItem({
  index,
  top,
  left,
  width,
  dir,
  progress,
  open,
  lit,
  onHover,
}: {
  index: number;
  top: string;
  left: string;
  width: string;
  dir: number;
  progress: MotionValue<number>;
  open: boolean;
  lit: boolean;
  onHover: (idx: number | null) => void;
}) {
  const opacity = useTransform(progress, [0.35, 0.9], [0, 1]);
  const x = useTransform(progress, [0, 1], [-dir * STAGE_CARDS.restInset, dir * STAGE_CARDS.outward]);

  return (
    <li style={{ top, left, width }} className="absolute -translate-y-1/2">
      <motion.div
        style={{ opacity, x }}
        onPointerEnter={(e) => e.pointerType === 'mouse' && onHover(index)}
        onPointerLeave={() => onHover(null)}
        className={`hero-stage-card px-[0.65em] py-[0.7em] ${open ? 'pointer-events-auto' : ''} ${
          lit ? 'hero-stage-card-lit' : ''
        }`}
      >
        <StageCardBody index={index} />
      </motion.div>
    </li>
  );
}

import { useId, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Compass, PenTool, Rocket, Sparkle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Reveal } from '../lib/motion';
import content from '@/data/content.json';

// SupaFlow bolt icon matching HeroCoreVisual & public/favicon.svg
const BOLT_PATH =
  'M25.946 44.938c-.664.845-2.021.375-2.021-.698V33.937a2.26 2.26 0 0 0-2.262-2.262H10.287c-.92 0-1.456-1.04-.92-1.788l7.48-10.471c1.07-1.497 0-3.578-1.842-3.578H1.237c-.92 0-1.456-1.04-.92-1.788L10.013.474c.214-.297.556-.474.92-.474h28.894c.92 0 1.456 1.04.92 1.788l-7.48 10.471c-1.07 1.498 0 3.579 1.842 3.579h11.377c.943 0 1.473 1.088.89 1.83L25.947 44.94z';

function SupaFlowBolt({ className }: { className?: string }) {
  const uid = useId().replace(/[^\w-]/g, '');
  return (
    <svg viewBox="0 0 48 46" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={`${uid}-bolt`} x1="4" y1="0" x2="44" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF85B8" />
          <stop offset="55%" stopColor="#FF1F8F" />
          <stop offset="100%" stopColor="#FF477E" />
        </linearGradient>
      </defs>
      <path d={BOLT_PATH} fill={`url(#${uid}-bolt)`} />
    </svg>
  );
}

// ─── Primitives ───
function BentoCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <article
      className={cn(
        'relative flex min-h-[288px] flex-col overflow-hidden rounded-[20px] border border-black/[0.07] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-[box-shadow,border-color] duration-200 hover:border-black/[0.12] hover:shadow-[0_14px_34px_-16px_rgba(16,24,40,0.12)]',
        className
      )}
    >
      {children}
    </article>
  );
}

function CardTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="px-6 text-center text-[19px] sm:text-[20px] leading-7 font-medium tracking-tight text-ink">
      {children}
    </h3>
  );
}

// ─── Card 1: Conversion-First Grid ───
function ConversionGrid() {
  const cols = 5;
  const rows = 3;
  const highlight = 1 * cols + 2;

  return (
    <div className="relative flex-1 min-h-[190px]">
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
        <div
          className="grid [mask-image:radial-gradient(ellipse_75%_75%_at_50%_50%,#000_35%,transparent_88%)]"
          style={{
            gridTemplateColumns: `repeat(${cols}, 72px)`,
            gridTemplateRows: `repeat(${rows}, 72px)`,
          }}
        >
          {Array.from({ length: cols * rows }).map((_, i) => (
            <div
              key={i}
              className={cn(
                'flex size-[72px] items-center justify-center border border-black/[0.08]',
                i === highlight && 'bg-pink-50/90'
              )}
            >
              {i === highlight && <SupaFlowBolt className="size-9" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Card 2: Built for Speed Hub ───
function LaunchHubVisual() {
  const uid = useId().replace(/[^\w-]/g, '');
  const nodes = [
    { label: 'Strategy', Icon: Compass },
    { label: 'Design', Icon: PenTool },
    { label: 'Launch', Icon: Rocket },
  ];

  return (
    <div className="relative flex-1 flex flex-col items-center justify-center px-6 pt-8 pb-4">
      {/* Top Brand Hub Pill */}
      <div className="relative z-10 inline-flex items-center gap-2.5 rounded-2xl border border-black/[0.08] bg-white px-4 py-2.5 shadow-[0_8px_24px_-8px_rgba(16,24,40,0.12)]">
        <span className="flex size-8 items-center justify-center rounded-lg bg-ink shadow-sm">
          <SupaFlowBolt className="size-4" />
        </span>
        <span className="text-xl font-semibold tracking-tight text-ink">
          SupaFlow<span className="text-brand-pink">.</span>
        </span>
      </div>

      {/* Connecting Traces SVG */}
      <svg
        viewBox="0 0 260 64"
        fill="none"
        aria-hidden="true"
        className="w-[240px] sm:w-[260px] h-14 overflow-visible"
      >
        <defs>
          <linearGradient id={`${uid}-trace`} x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF1F8F" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#1A1A1A" stopOpacity="0.16" />
          </linearGradient>
        </defs>
        <path d="M130 0 V18 C130 34 42 26 42 58" stroke={`url(#${uid}-trace)`} strokeWidth="1.5" />
        <path d="M130 0 V58" stroke={`url(#${uid}-trace)`} strokeWidth="1.5" />
        <path d="M130 0 V18 C130 34 218 26 218 58" stroke={`url(#${uid}-trace)`} strokeWidth="1.5" />

        {/* Subtle traveling pulse dots */}
        <circle r="2.5" fill="#FF1F8F" className="motion-reduce:hidden">
          <animateMotion dur="2.6s" repeatCount="indefinite" path="M130 0 V18 C130 34 42 26 42 58" />
        </circle>
        <circle r="2.5" fill="#3A86FF" className="motion-reduce:hidden">
          <animateMotion dur="2.6s" begin="0.8s" repeatCount="indefinite" path="M130 0 V58" />
        </circle>
        <circle r="2.5" fill="#7B2CBF" className="motion-reduce:hidden">
          <animateMotion dur="2.6s" begin="1.6s" repeatCount="indefinite" path="M130 0 V18 C130 34 218 26 218 58" />
        </circle>
      </svg>

      {/* Connected Process Nodes */}
      <div className="relative z-10 flex items-center justify-center gap-6 sm:gap-8">
        {nodes.map(({ label, Icon }) => (
          <div key={label} className="flex flex-col items-center gap-1.5">
            <div className="flex size-12 items-center justify-center rounded-full border border-black/10 bg-gradient-to-b from-zinc-800 to-ink text-white shadow-[0_8px_18px_-6px_rgba(0,0,0,0.35)]">
              <Icon className="size-5 stroke-[1.75]" aria-hidden="true" />
            </div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-gray-600">
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Card 3: Brand & UI Craft Orbit ───
function FigmaOrbit() {
  return (
    <div className="relative flex-1 min-h-[190px]">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative h-[126px] w-[230px] shrink-0">
          {/* Tilted elliptical orbit ring */}
          <svg
            viewBox="0 0 230 110"
            fill="none"
            aria-hidden="true"
            className="absolute top-[14px] left-0 h-[110px] w-[230px]"
          >
            <ellipse
              cx="115"
              cy="55"
              rx="106"
              ry="32"
              transform="rotate(-11 115 55)"
              stroke="#1A1A1A"
              strokeOpacity="0.22"
              strokeWidth="1.25"
            />
            <circle cx="195" cy="40" r="2.5" fill="#FF1F8F" />
          </svg>

          {/* Clean Figma mark */}
          <svg
            viewBox="0 0 60 90"
            fill="none"
            aria-hidden="true"
            className="absolute top-0 left-1/2 h-[90px] w-[60px] -translate-x-1/2 drop-shadow-[0_6px_14px_rgba(0,0,0,0.08)]"
          >
            <path d="M15 90c8.284 0 15-6.716 15-15V60H15C6.716 60 0 66.716 0 75s6.716 15 15 15Z" fill="#0ACF83" />
            <path d="M0 45c0-8.284 6.716-15 15-15h15v30H15C6.716 60 0 53.284 0 45Z" fill="#A259FF" />
            <path d="M0 15C0 6.716 6.716 0 15 0h15v30H15C6.716 30 0 23.284 0 15Z" fill="#F24E1E" />
            <path d="M30 0h15c8.284 0 15 6.716 15 15s-6.716 15-15 15H30V0Z" fill="#FF7262" />
            <path d="M60 45c0 8.284-6.716 15-15 15s-15-6.716-15-15 6.716-15 15-15 15 6.716 15 15Z" fill="#1ABCFE" />
          </svg>

          <Sparkle className="absolute top-[70px] left-[188px] size-[13px] fill-ink text-ink" />
          <Sparkle className="absolute top-[100px] left-[32px] size-[11px] fill-ink text-ink" />
        </div>
      </div>
    </div>
  );
}

// ─── Card 4: Full Ownership Code Window ───
function CodeEditor() {
  const lines: ReactNode[] = [
    <>
      <span className="text-violet-600">export function </span>
      <span className="text-blue-600">LaunchHero</span>
      {'() {'}
    </>,
    <>
      {'  '}
      <span className="text-violet-600">const</span> {'{ status }'} ={' '}
      <span className="text-blue-600">useSprint</span>
      {'();'}
    </>,
    <>
      {'  '}
      <span className="text-rose-700">&lt;motion.div</span>{' '}
      <span className="text-amber-700">layout</span>
    </>,
    <>
      {'    '}
      <span className="text-amber-700">className</span>=
      <span className="text-emerald-700">&quot;ship-in-5d&quot;</span>
      &gt;
    </>,
    <>
      {'  '}
      <span className="text-rose-700">&lt;/motion.div&gt;</span>
    </>,
  ];

  return (
    <div className="relative flex-1 flex flex-col justify-end pt-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-6 bottom-2 left-6 h-36 rounded-3xl bg-pink-200/30 blur-2xl"
      />
      <div className="relative mr-4 ml-[-14px] overflow-hidden rounded-t-2xl border border-b-0 border-black/[0.08] bg-white shadow-[0_-8px_30px_rgba(16,24,40,0.06)]">
        <div className="flex items-center justify-between px-4 py-3 pl-6">
          <div className="flex items-center gap-4">
            <div className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-red-400" />
              <span className="size-2.5 rounded-full bg-amber-400" />
              <span className="size-2.5 rounded-full bg-green-400" />
            </div>
            <span className="text-xs text-gray-600">LaunchHero.tsx</span>
          </div>
          <span className="text-xs text-gray-600">React + TS</span>
        </div>
        <div className="border-t border-black/[0.06]" />
        <pre className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pl-6 pr-4 py-3 pb-4 font-mono text-[12px] sm:text-[12.5px] leading-[22px] text-ink">
          {lines.map((line, i) => (
            <div key={i} className="whitespace-pre">
              {line}
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}

// ─── Card 5: Production Stack Belt ───
const TECH_BELT_PATH = 'M-40 172C20 172 55 112 185.5 112C316 112 351 172 411 172';
const TECH_BELT_DURATION = 22;

const techIcons = [
  {
    name: 'TypeScript',
    bg: 'bg-[#3178C6]',
    node: (
      <svg viewBox="0 0 24 24" fill="none" className="size-7 text-white">
        <path
          d="M3 3h18v18H3V3Zm10.5 11.2v-1.9h2.2V10.7H9.1v1.6h2.2V18h2.2v-3.8Zm4.2 3.9c1.9 0 3.1-.9 3.1-2.4 0-1.3-.8-1.9-2.2-2.3l-.8-.2c-.6-.2-.9-.4-.9-.7 0-.4.4-.7 1-.7.7 0 1.2.3 1.4.8l1.6-.9c-.4-1.1-1.5-1.7-3-1.7-1.7 0-2.9.9-2.9 2.3 0 1.2.8 1.9 2.1 2.2l.8.2c.7.2 1 .4 1 .8 0 .4-.4.7-1.1.7-.8 0-1.4-.4-1.7-1l-1.6.9c.5 1.2 1.6 2 3.2 2Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    name: 'Next.js',
    bg: 'bg-neutral-950',
    node: (
      <svg viewBox="0 0 24 24" fill="none" className="size-7 text-white">
        <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.6" />
        <path d="M9 16V8l7.5 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M15 8v5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: 'React',
    bg: 'bg-[#5ED3F0]',
    node: (
      <svg viewBox="0 0 24 24" fill="none" className="size-7 text-white">
        <circle cx="12" cy="12" r="2" fill="currentColor" />
        <ellipse cx="12" cy="12" rx="9" ry="3.6" stroke="currentColor" strokeWidth="1.5" />
        <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" stroke="currentColor" strokeWidth="1.5" />
        <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    name: 'Tailwind CSS',
    bg: 'bg-[#38BDF8]',
    node: (
      <svg viewBox="0 0 24 24" fill="none" className="size-7 text-white">
        <path
          d="M12 6c-2.667 0-4.333 1.333-5 4 1-1.333 2.167-1.833 3.5-1.5.76.19 1.305.74 1.908 1.352C13.39 10.85 14.53 12 17 12c2.667 0 4.333-1.333 5-4-1 1.333-2.167 1.833-3.5 1.5-.76-.19-1.305-.74-1.908-1.352C15.61 7.15 14.47 6 12 6ZM7 12c-2.667 0-4.333 1.333-5 4 1-1.333 2.167-1.833 3.5-1.5.76.19 1.305.74 1.908 1.352C8.39 16.85 9.53 18 12 18c2.667 0 4.333-1.333 5-4-1 1.333-2.167 1.833-3.5 1.5-.76-.19-1.305-.74-1.908-1.352C10.61 13.15 9.47 12 7 12Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    name: 'Vercel',
    bg: 'bg-neutral-950',
    node: (
      <svg viewBox="0 0 24 24" fill="none" className="size-6 text-white">
        <path d="M12 4L21 20H3L12 4Z" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: 'Supabase',
    bg: 'bg-emerald-600',
    node: (
      <svg viewBox="0 0 24 24" fill="none" className="size-6 text-white">
        <path d="M13.3 21.3c-.5.6-1.5.3-1.5-.5v-7.5H5.2c-1 0-1.5-1.1-.9-1.9L12.7 2.7c.5-.6 1.5-.3 1.5.5v7.5h6.6c1 0 1.5 1.1.9 1.9l-8.4 8.7Z" fill="currentColor" />
      </svg>
    ),
  },
];

function TechBelt() {
  const step = TECH_BELT_DURATION / techIcons.length;

  return (
    <div className="relative flex-1 min-h-[264px]">
      <svg
        viewBox="0 0 371 258"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full motion-reduce:hidden"
      >
        {techIcons.map((icon, i) => (
          <g key={icon.name}>
            <animateMotion
              dur={`${TECH_BELT_DURATION}s`}
              begin={`${-i * step}s`}
              repeatCount="indefinite"
              calcMode="linear"
              rotate="auto"
              path={TECH_BELT_PATH}
            />
            <foreignObject x="-32" y="-32" width="64" height="64" className="overflow-visible">
              <div
                className={cn(
                  'flex size-[64px] items-center justify-center rounded-[18px] shadow-[0_16px_32px_rgba(16,24,40,0.22)]',
                  icon.bg
                )}
              >
                {icon.node}
              </div>
            </foreignObject>
          </g>
        ))}
      </svg>

      <div
        aria-hidden="true"
        className="absolute inset-0 hidden flex-wrap items-center justify-center gap-3 p-6 motion-reduce:flex"
      >
        {techIcons.map((icon) => (
          <div
            key={icon.name}
            className={cn('flex size-[52px] items-center justify-center rounded-[16px] shadow-md', icon.bg)}
          >
            {icon.node}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Card 6: Smooth Motion Curve ───
const MOTION_LOOP_PATH =
  'M-18 145 C40 140 92 78 148 92 C215 110 218 194 176 198 C134 202 128 142 184 128 C252 110 315 150 388 118';

function MotionCurveVisual() {
  return (
    <div className="relative flex-1 flex flex-col pt-6 min-h-[264px]">
      <CardTitle>Smooth animations with motion</CardTitle>

      <div className="relative flex-1 overflow-hidden">
        <svg
          viewBox="0 0 360 220"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        >
          <path
            d={MOTION_LOOP_PATH}
            stroke="#1A1A1A"
            strokeOpacity="0.16"
            strokeWidth="1.5"
            strokeDasharray="5 6"
            strokeLinecap="round"
          />

          <g className="motion-reduce:hidden">
            <animateMotion dur="5.6s" repeatCount="indefinite" path={MOTION_LOOP_PATH} />
            <foreignObject x="-22" y="-22" width="44" height="44" className="overflow-visible">
              <div className="flex size-11 items-center justify-center rounded-full border border-black/10 bg-gradient-to-b from-zinc-800 to-ink shadow-[0_10px_24px_rgba(16,24,40,0.28)]">
                <SupaFlowBolt className="size-4.5" />
              </div>
            </foreignObject>
          </g>

          <foreignObject x="62" y="96" width="44" height="44" className="hidden overflow-visible motion-reduce:block">
            <div className="flex size-11 items-center justify-center rounded-full border border-black/10 bg-gradient-to-b from-zinc-800 to-ink shadow-md">
              <SupaFlowBolt className="size-4.5" />
            </div>
          </foreignObject>
        </svg>
      </div>
    </div>
  );
}

// ─── Services Section ───
export default function Services() {
  const { services } = content;

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="py-20 sm:py-32 px-5 sm:px-8 lg:px-12 bg-surface border-t border-black/5"
    >
      <div className="max-w-[82.5rem] mx-auto">
        <Reveal className="mb-10 sm:mb-14">
          <h2
            id="services-heading"
            className="text-[clamp(2rem,5vw,4.5rem)] font-semibold tracking-tight leading-[1.05]"
          >
            {services.heading.split('before')[0]}
            <br className="hidden md:block" />
            before{services.heading.split('before')[1]}
          </h2>
        </Reveal>

        <div className="flex w-full flex-col gap-5">
          <div className="grid gap-5 lg:grid-cols-[1fr_1.25fr_1fr]">
            <BentoCard className="pt-8">
              <CardTitle>
                <Link to="/services/saas-web-design" className="hover:text-brand-pink transition-colors">
                  Conversion-first layouts from day one
                </Link>
              </CardTitle>
              <ConversionGrid />
            </BentoCard>

            <BentoCard className="pb-7">
              <LaunchHubVisual />
              <CardTitle>Built for speed, shipped in 5 days</CardTitle>
            </BentoCard>

            <BentoCard className="pb-7">
              <FigmaOrbit />
              <CardTitle>Brand &amp; UI craft that earns trust</CardTitle>
            </BentoCard>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <BentoCard className="min-h-[264px] pt-7">
              <CardTitle>
                <Link to="/services/custom-web-apps" className="hover:text-brand-pink transition-colors">
                  Full control over your code. Zero lock-in.
                </Link>
              </CardTitle>
              <CodeEditor />
            </BentoCard>

            <BentoCard className="min-h-[264px]">
              <h3 className="sr-only">
                Built with TypeScript, Next.js, React, Tailwind CSS, Vercel and Supabase
              </h3>
              <TechBelt />
            </BentoCard>

            <BentoCard className="min-h-[264px]">
              <MotionCurveVisual />
            </BentoCard>
          </div>
        </div>
      </div>
    </section>
  );
}

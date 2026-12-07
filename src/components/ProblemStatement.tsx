import { Fragment, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Minus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Magnetic, Reveal, snappyTransition, springTransition } from '../lib/motion';
import { Button } from '@/components/ui/button';
import content from '@/data/content.json';

type ProblemItem = (typeof content.problem.items)[number];

const SUPAFLOW_COUNTERPOINTS: Record<
  string,
  { title: string; badge: string; description: string }
> = {
  '01': {
    title: 'Ship in five focused days',
    badge: 'Days 1–5 delivery',
    description:
      'Align on a 30-minute kickoff call, approve direction on Day 2, and launch production code by Day 5—before competitors move.',
  },
  '02': {
    title: 'Built to earn instant trust',
    badge: 'Conversion-first',
    description:
      'Sharp positioning, bespoke interaction craft, and clear hierarchy make visitors confident in your product in the first five seconds.',
  },
  '03': {
    title: 'Fixed scope & full ownership',
    badge: 'Zero retainers',
    description:
      'One upfront price agreed before work starts, with 100% of custom design files and production source code handed directly to you.',
  },
};

const PILL_SPRING = { type: 'spring' as const, stiffness: 420, damping: 32, mass: 0.8 };

function PaneHeader({ variant }: { variant: 'agency' | 'supaflow' }) {
  const isSupaflow = variant === 'supaflow';
  return (
    <div
      className={`px-6 sm:px-8 py-4 border-b border-black/10 flex items-center justify-between ${
        isSupaflow ? 'bg-[#F2ECFF]' : 'bg-surface/65 md:border-r md:border-r-black/10'
      }`}
    >
      <span
        className={`font-mono text-[11px] uppercase tracking-[0.14em] flex items-center gap-2 ${
          isSupaflow ? 'text-ink font-semibold' : 'text-ink/50'
        }`}
      >
        <span
          className={`size-1.5 rounded-full ${isSupaflow ? 'bg-brand-purple' : 'bg-brand-orange'}`}
        />
        {isSupaflow ? 'With SupaFlow' : 'Typical Agency'}
      </span>
      <span
        className={`font-mono text-[11px] uppercase tracking-wider ${
          isSupaflow ? 'text-brand-purple font-medium' : 'text-[#B83B0E]'
        }`}
      >
        {isSupaflow ? 'The Outcome' : 'The Friction'}
      </span>
    </div>
  );
}

function AgencyRow({
  item,
  isLit,
  divider,
  onEnter,
  onLeave,
}: {
  item: ProblemItem;
  isLit: boolean;
  divider: string;
  onEnter: () => void;
  onLeave: () => void;
}) {
  return (
    <div
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className={`px-6 sm:px-8 py-6 sm:py-7 md:border-r md:border-r-black/10 transition-colors duration-200 ${divider} ${
        isLit ? 'bg-[#EFEFF2]' : 'bg-surface/65'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <span className="mt-1 size-5 rounded-full border border-black/10 bg-white flex items-center justify-center shrink-0 text-ink/40">
          <Minus className="size-3" strokeWidth={2} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3
              className={`text-base sm:text-lg font-semibold tracking-tight transition-colors ${
                isLit ? 'text-ink' : 'text-ink/75'
              }`}
            >
              {item.title}
            </h3>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#B83B0E]">
              {item.cost.replace(/^Cost:\s*/i, '')}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 leading-relaxed mt-2">
            {item.description}
          </p>
        </div>
      </div>
    </div>
  );
}

function SupaflowRow({
  item,
  isLit,
  divider,
  onEnter,
  onLeave,
}: {
  item: ProblemItem;
  isLit: boolean;
  divider: string;
  onEnter: () => void;
  onLeave: () => void;
}) {
  const counter = SUPAFLOW_COUNTERPOINTS[item.number];
  return (
    <div
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className={`px-6 sm:px-8 py-6 sm:py-7 transition-colors duration-200 ${divider} ${
        isLit ? 'bg-[#EFE8FF]' : 'bg-[#F7F3FF]'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <span
          className={`mt-1 size-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
            isLit ? 'bg-brand-purple text-white' : 'bg-brand-purple/15 text-brand-purple'
          }`}
        >
          <Check className="size-3" strokeWidth={2.5} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base sm:text-lg font-semibold tracking-tight text-ink">
              {counter.title}
            </h3>
            <span className="font-mono text-[10px] uppercase tracking-wider text-brand-purple font-medium">
              {counter.badge}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mt-2">
            {counter.description}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ProblemStatement() {
  const { problem } = content;
  const reduceMotion = useReducedMotion() ?? false;
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [mobilePane, setMobilePane] = useState<'agency' | 'supaflow'>('agency');

  return (
    <section
      id="problem"
      aria-labelledby="problem-heading"
      className="py-24 sm:py-32 bg-white border-t border-black/5 px-5 sm:px-8 lg:px-12"
    >
      <div className="max-w-[82.5rem] mx-auto">
        {/* Top Editorial Header */}
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14">
          <h2
            id="problem-heading"
            className="text-[clamp(2rem,4.4vw,3.75rem)] font-semibold tracking-tight leading-[1.04] text-ink max-w-[19ch]"
          >
            {problem.heading}
          </h2>
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed max-w-md">
            {problem.description}
          </p>
        </Reveal>

        {/* Smooth Sliding Segmented Control for Mobile (inspired by 21st.dev Segmented Control & Animated Tabs) */}
        <div
          role="tablist"
          aria-label="Compare agency workflow vs SupaFlow"
          className="relative inline-flex md:hidden items-center rounded-full border border-black/10 bg-surface p-1 mb-5"
        >
          {(
            [
              { id: 'agency', label: 'Traditional Agency' },
              { id: 'supaflow', label: 'SupaFlow 5-Day Way' },
            ] as const
          ).map((tab) => {
            const isActive = mobilePane === tab.id;
            return (
              <motion.button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setMobilePane(tab.id)}
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                className={`relative px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ink/30 transition-colors duration-200 ${
                  isActive
                    ? tab.id === 'supaflow'
                      ? 'text-white'
                      : 'text-ink'
                    : 'text-ink/55 hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="problem-mobile-pill"
                    transition={reduceMotion ? { duration: 0.01 } : PILL_SPRING}
                    className={`absolute inset-0 rounded-full shadow-xs ${
                      tab.id === 'supaflow' ? 'bg-ink' : 'bg-white'
                    }`}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Mobile Animated Pane Switch */}
        <div className="md:hidden rounded-2xl border border-black/10 bg-white overflow-hidden shadow-[0_20px_60px_-30px_rgba(0,0,0,0.08)]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={mobilePane}
              initial={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: mobilePane === 'supaflow' ? 18 : -18 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: mobilePane === 'supaflow' ? -18 : 18 }
              }
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            >
              <PaneHeader variant={mobilePane} />
              {problem.items.map((item, idx) => {
                const divider =
                  idx < problem.items.length - 1 ? 'border-b border-black/[0.08]' : '';
                return mobilePane === 'agency' ? (
                  <AgencyRow
                    key={item.number}
                    item={item}
                    isLit={false}
                    divider={divider}
                    onEnter={() => {}}
                    onLeave={() => {}}
                  />
                ) : (
                  <SupaflowRow
                    key={item.number}
                    item={item}
                    isLit={false}
                    divider={divider}
                    onEnter={() => {}}
                    onLeave={() => {}}
                  />
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Desktop Aligned 2-Column Comparison Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={springTransition}
          className="hidden md:grid md:grid-cols-2 rounded-3xl border border-black/10 bg-white overflow-hidden shadow-[0_20px_60px_-30px_rgba(0,0,0,0.08)]"
        >
          <PaneHeader variant="agency" />
          <PaneHeader variant="supaflow" />

          {problem.items.map((item, idx) => {
            const isLit = hoveredRow === idx;
            const divider = idx < problem.items.length - 1 ? 'border-b border-black/[0.08]' : '';
            return (
              <Fragment key={item.number}>
                <AgencyRow
                  item={item}
                  isLit={isLit}
                  divider={divider}
                  onEnter={() => setHoveredRow(idx)}
                  onLeave={() => setHoveredRow(null)}
                />
                <SupaflowRow
                  item={item}
                  isLit={isLit}
                  divider={divider}
                  onEnter={() => setHoveredRow(idx)}
                  onLeave={() => setHoveredRow(null)}
                />
              </Fragment>
            );
          })}
        </motion.div>

        {/* Bottom Outcome Strip */}
        <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 px-1">
          <div className="grid grid-cols-3 gap-3 sm:gap-6 lg:flex lg:items-center lg:gap-8">
            <div className="flex flex-col lg:flex-row lg:items-baseline lg:gap-1.5">
              <strong className="text-ink font-semibold text-xs sm:text-sm whitespace-nowrap">5 days</strong>
              <span className="text-[11px] sm:text-xs lg:text-sm text-gray-500 leading-tight">kickoff to launch</span>
            </div>
            <div className="flex flex-col lg:flex-row lg:items-baseline lg:gap-1.5">
              <strong className="text-ink font-semibold text-xs sm:text-sm whitespace-nowrap">Fixed scope</strong>
              <span className="text-[11px] sm:text-xs lg:text-sm text-gray-500 leading-tight">agreed upfront</span>
            </div>
            <div className="flex flex-col lg:flex-row lg:items-baseline lg:gap-1.5">
              <strong className="text-ink font-semibold text-xs sm:text-sm whitespace-nowrap">100% ownership</strong>
              <span className="text-[11px] sm:text-xs lg:text-sm text-gray-500 leading-tight">of code &amp; design</span>
            </div>
          </div>

          <Magnetic strength={0.15} className="w-full sm:w-auto shrink-0">
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              transition={snappyTransition}
              className="w-full sm:w-auto"
            >
              <Button className="w-full sm:w-auto shadow-sm group" asChild>
                <Link to="/book-a-call">
                  <span>Book your 5-day sprint</span>
                  <ArrowRight className="transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-rotate-45" />
                </Link>
              </Button>
            </motion.div>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}

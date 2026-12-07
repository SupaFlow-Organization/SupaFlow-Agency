import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { ImageWithSkeleton } from '@/components/ui/image-with-skeleton';
import { Reveal, springTransition, useInView } from '../lib/motion';
import content from '@/data/content.json';

const STEP_DAYS = ['Day 01', 'Day 02', 'Days 03 & 04', 'Day 05'] as const;

type ProcessStep = (typeof content.process.steps)[number];

function TimelineMilestone({ step, index }: { step: ProcessStep; index: number }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const isLit = useInView(rowRef, { once: true, margin: '-18% 0px -18% 0px' });
  const isEven = index % 2 === 0;
  const dayLabel = STEP_DAYS[index] ?? `Step ${step.number}`;
  const cleanTitle = step.title.replace(/^\d+\.\s*/, '');

  return (
    <motion.div
      ref={rowRef}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      animate={isLit || prefersReducedMotion ? { opacity: 1, y: 0 } : undefined}
      transition={{ ...springTransition, duration: 0.55 }}
      className="relative grid grid-cols-1 md:grid-cols-2 items-center gap-6 md:gap-16 lg:gap-20 pl-10 md:pl-0"
    >
      {/* Center / Left Rail Milestone Dot */}
      <span
        aria-hidden="true"
        className={`absolute left-3 md:left-1/2 top-2 md:top-1/2 -translate-x-1/2 md:-translate-y-1/2 z-10 size-3 rounded-full ring-4 ring-white border-2 transition-[transform,background-color,border-color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          isLit
            ? 'bg-ink border-brand-pink scale-110'
            : 'bg-white border-black/25 scale-100'
        }`}
      />

      {/* Text Side */}
      <div
        className={
          isEven
            ? 'md:text-right flex flex-col md:items-end'
            : 'md:order-2 md:text-left flex flex-col md:items-start'
        }
      >
        <div className="font-mono text-xs uppercase tracking-[0.12em] text-gray-400 mb-2">
          <span className={isLit ? 'text-brand-pink font-semibold' : ''}>{step.number}</span>
          {' · '}
          <span>({dayLabel})</span>
        </div>
        <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink mb-2.5 sm:mb-3">
          {cleanTitle}
        </h3>
        <p className="text-sm sm:text-base text-gray-600 leading-relaxed max-w-md">
          {step.description}
        </p>
      </div>

      {/* Image Side */}
      <div className={isEven ? '' : 'md:order-1'}>
        <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-black/[0.08] bg-surface shadow-[0_18px_45px_-22px_rgba(16,24,40,0.18)]">
          {step.image && (
            <div className="h-full w-full transform-gpu transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.045] motion-reduce:transition-none">
              <ImageWithSkeleton
                src={step.image}
                alt={cleanTitle}
                containerClassName="h-full w-full"
                className="h-full w-full object-cover"
              />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function Process() {
  const [lead, days] = content.process.heading.split('In five');
  const timelineRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 72%', 'end 62%'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="relative z-0 bg-white border-t border-black/5 py-20 sm:py-32 px-5 sm:px-8 lg:px-12"
    >
      <div className="max-w-[82.5rem] mx-auto">
        <Reveal className="border-b border-black/10 pb-10 sm:pb-12 mb-14 sm:mb-20">
          <h2
            id="process-heading"
            className="text-[clamp(2.15rem,5vw,4.5rem)] font-semibold tracking-tight leading-[1.05] text-ink"
          >
            {days !== undefined ? (
              <>
                {lead}
                <br className="sm:hidden" />
                In five{days}
              </>
            ) : (
              content.process.heading
            )}
          </h2>
          <p className="mt-4 max-w-xl text-sm sm:text-base text-gray-600 leading-relaxed">
            A focused 5-day sprint designed to take you from a 30-minute kickoff call to live production code.
          </p>
        </Reveal>

        {/* Scroll-Animated Vertical Timeline (adapted from @shadcnspace/timeline-01) */}
        <div ref={timelineRef} className="relative py-2">
          {/* Background vertical rail */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-3 md:left-1/2 md:-translate-x-1/2 w-[1.5px] bg-black/10 rounded-full overflow-hidden"
          >
            <motion.div
              className="h-full w-full origin-top bg-gradient-to-b from-brand-orange via-brand-pink to-brand-blue"
              style={{ scaleY: prefersReducedMotion ? 1 : smoothProgress }}
            />
          </div>

          <div className="flex flex-col gap-16 sm:gap-20 lg:gap-24">
            {content.process.steps.map((step, i) => (
              <TimelineMilestone key={step.number} step={step} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

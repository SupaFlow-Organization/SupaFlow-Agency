import { Fragment, useState } from 'react';
import { Icon } from '@iconify/react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Magnetic, snappyTransition, springTransition } from '../lib/motion';
import HeroCoreVisual from './HeroCoreVisual';
import { Button } from '@/components/ui/button';
import { SecondDraftText } from '@/components/ui/second-draft-text';
import content from '@/data/content.json';

const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

export default function Hero({ isLoaded = true }: { isLoaded?: boolean }) {
  const { hero } = content;
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [headlineDone, setHeadlineDone] = useState(false);
  const showFollowUp = isLoaded && (prefersReducedMotion || headlineDone);

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate z-[1] bg-surface min-h-[calc(100svh-6rem)] sm:min-h-[calc(100svh-7rem)] lg:min-h-[calc(100svh-7.5rem)] flex flex-col justify-center pt-24 sm:pt-28 lg:pt-20 pb-8 sm:pb-10 overflow-hidden px-5 sm:px-8 lg:px-12"
    >
      <motion.div
        className="absolute top-[-20%] right-0 w-[65vw] h-[65vh] stripe-gradient opacity-45 blur-[70px] pointer-events-none -z-10 rotate-12 transform-gpu"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={isLoaded ? { scale: 1, opacity: 0.45 } : { scale: 0.8, opacity: 0 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
      />

      <div className="max-w-[82.5rem] mx-auto w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.14fr)_minmax(0,0.86fr)] gap-6 lg:gap-8 xl:gap-10 items-center">
          <div className="contents lg:flex lg:flex-col lg:gap-5 lg:items-start">
            <div className="@container order-1 lg:order-none flex flex-col gap-4 sm:gap-5 items-start w-full">
              <h1
                id="hero-heading"
                className="w-full text-[clamp(1.65rem,9.5cqw,5rem)] leading-[1.04] font-semibold tracking-[-0.055em] text-ink"
              >
                <SecondDraftText
                  active={isLoaded}
                  lead="Launch in"
                  struckWord="months"
                  finalWord="days"
                  punctuation="."
                  onRevealComplete={() => setHeadlineDone(true)}
                  after={
                    <>
                      <span className="text-gradient">
                        {hero.headingHighlight.split(/(?<=r)(?=t)/).map((part, i, arr) => (
                          <Fragment key={i}>
                            {part}
                            {i < arr.length - 1 && (
                              <span className="inline-block w-[0.045em]" aria-hidden="true" />
                            )}
                          </Fragment>
                        ))}
                      </span>
                      {hero.headingSuffix ? ` ${hero.headingSuffix}` : ''}
                    </>
                  }
                />
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
                animate={
                  showFollowUp
                    ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                    : { opacity: 0, y: 16, filter: 'blur(4px)' }
                }
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.55,
                  ease: REVEAL_EASE,
                }}
                className="text-gray-600 font-normal leading-relaxed text-base sm:text-lg max-w-xl"
              >
                {hero.description}
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
              animate={
                showFollowUp
                  ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                  : { opacity: 0, y: 16, filter: 'blur(4px)' }
              }
              transition={{
                duration: prefersReducedMotion ? 0 : 0.55,
                delay: showFollowUp && !prefersReducedMotion ? 0.14 : 0,
                ease: REVEAL_EASE,
              }}
              className={`order-3 sm:order-2 lg:order-none w-full sm:w-auto flex flex-col sm:flex-row gap-3 sm:gap-4 pt-1 sm:pt-2 items-stretch sm:items-center ${
                showFollowUp ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <Magnetic strength={0.15} className="w-full sm:w-auto">
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} transition={snappyTransition} className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto h-12 px-7 group" asChild>
                    <Link to="/book-a-call">
                      {hero.ctaSecondary}{' '}
                      <Icon
                        icon="solar:arrow-right-linear"
                        width={16}
                        className="transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-rotate-45"
                      />
                    </Link>
                  </Button>
                </motion.div>
              </Magnetic>

              <Magnetic strength={0.15} className="w-full sm:w-auto">
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} transition={snappyTransition} className="w-full sm:w-auto">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto h-12 px-7 ring-black/20 bg-white/80" asChild>
                    <a href="#work">
                      {hero.cta}
                    </a>
                  </Button>
                </motion.div>
              </Magnetic>
            </motion.div>
          </div>

          {/* Interactive Isometric 3D Launch Engine */}
          <motion.div
            className="order-2 sm:order-3 lg:order-none w-full flex justify-center"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={isLoaded ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
            transition={{ ...springTransition, delay: 0.15 }}
          >
            <HeroCoreVisual />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

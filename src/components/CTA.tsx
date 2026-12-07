import { motion } from 'framer-motion';
import { ArrowRight, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Magnetic, Reveal, snappyTransition } from '../lib/motion';
import { Button } from '@/components/ui/button';
import content from '@/data/content.json';

interface CTAProps {
  showGradient?: boolean;
}

const AUDIENCE_LANES = [
  'Ambitious Founders',
  'Seed & Series A Startups',
  'AI & SaaS Platforms',
  'Conversion-First Websites',
  'Product Launches',
  'Venture-Backed Brands',
  'Fintech & Web3 Teams',
  'Real Estate & Luxury',
  'E-Commerce Flagships',
  'Design & Creative Studios',
  'B2B Growth Teams',
  'Custom Web Applications',
] as const;

export default function CTA({ showGradient = false }: CTAProps) {
  const { cta, brand } = content;

  return (
    <section
      aria-labelledby="cta-heading"
      className="relative py-20 sm:py-32 bg-transparent px-5 sm:px-8 lg:px-12 overflow-hidden"
    >
      {showGradient && (
        <motion.div
          className="absolute inset-0 w-full h-full stripe-gradient opacity-30 blur-[80px] pointer-events-none z-0"
          animate={{ scale: [1, 1.05, 1], rotate: [0, 1, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* Split CTA with Vertical Scrolling Text Marquee (adapted from @lyanchouss/cta-with-text-marquee) */}
      <div className="relative z-10 max-w-[82.5rem] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        {/* Left: Headline, Copy & Dual CTAs */}
        <Reveal className="lg:col-span-6 flex flex-col items-start text-left">
          <h2
            id="cta-heading"
            className="text-[clamp(2.25rem,4.6vw,3.85rem)] font-semibold tracking-tight leading-[1.05] text-ink mb-4 sm:mb-5 whitespace-pre-line"
          >
            {cta.heading}
          </h2>
          <p className="text-base sm:text-lg text-gray-600 leading-relaxed mb-7 sm:mb-8 max-w-xl">
            {cta.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <Magnetic strength={0.15}>
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={snappyTransition}
              >
                <Button className="group" asChild>
                  <Link to="/book-a-call">
                    <span>{cta.button}</span>
                    <ArrowRight className="transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-rotate-45" />
                  </Link>
                </Button>
              </motion.div>
            </Magnetic>

            <Magnetic strength={0.15}>
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={snappyTransition}
              >
                <Button variant="secondary" className="ring-black/20 bg-white/80" asChild>
                  <a
                    href={`https://mail.google.com/mail/?view=cm&fs=1&to=${brand.email}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{cta.secondaryButton || 'Mail us'}</span>
                    <Mail aria-hidden="true" />
                  </a>
                </Button>
              </motion.div>
            </Magnetic>
          </div>

          <a
            href={`https://mail.google.com/mail/?view=cm&fs=1&to=${brand.email}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-8 font-mono text-[11px] text-gray-400 uppercase tracking-widest hover:text-ink transition-colors"
          >
            {brand.email}
          </a>
        </Reveal>

        {/* Right: Vertical Scrolling Categories Marquee (desktop only) */}
        <div
          aria-label="Teams and categories we build for"
          className="hidden lg:block lg:col-span-6 cta-vertical-marquee-wrap relative h-[340px] overflow-hidden select-none [mask-image:linear-gradient(to_bottom,transparent_0%,#000_24%,#000_76%,transparent_100%)]"
        >
          <div className="cta-vertical-marquee flex flex-col lg:items-end">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                aria-hidden={dup === 1 || undefined}
                className="flex flex-col gap-4 sm:gap-5 pb-4 sm:pb-5 lg:items-end"
              >
                {AUDIENCE_LANES.map((label) => (
                  <div
                    key={`${dup}-${label}`}
                    className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-ink/85 lg:text-right"
                  >
                    {label}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import GridOverlay from './components/GridOverlay';
import CustomCursor from './components/CustomCursor';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import Hero from './components/Hero';

import Marquee from './components/Marquee';
import Work from './components/Work';
import Testimonial from './components/Testimonial';
import ProblemStatement from './components/ProblemStatement';
import Services from './components/Services';
import Process from './components/Process';
import FAQ from './components/FAQ';
import CTA from './components/CTA';
import Footer from './components/Footer';
import {
  useCustomCursor,
  useHorizontalScroll,
  useStickyNav,
  useLenisScroll,
} from './hooks/useInteractions';
import { usePageMeta } from './hooks/usePageMeta';
import { useGlobalImagePrefetch } from './lib/prefetch';

let hasLoadedInCurrentSession = false;

export default function App() {
  usePageMeta({
    title: 'SupaFlow | Launch in Days. Start Growing Sooner.',
    description:
      'We launch conversion-first websites and scalable web applications in five focused days. Fixed scope, zero delays, 100% code ownership.',
    canonicalPath: '/',
  });
  const [isLoading, setIsLoading] = useState(() => !hasLoadedInCurrentSession);

  const handlePreloaderComplete = () => {
    hasLoadedInCurrentSession = true;
    setIsLoading(false);
  };

  const navRef = useStickyNav();

  useLenisScroll();
  useCustomCursor();
  useHorizontalScroll();
  useGlobalImagePrefetch();

  return (
    <div>
      <AnimatePresence mode="wait">
        {isLoading && <Preloader key="preloader" onComplete={handlePreloaderComplete} />}
      </AnimatePresence>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <GridOverlay />
      <CustomCursor />
      <Navbar navRef={navRef} />
      <main id="main-content">
        {/* 1. Hero */}
        <Hero isLoaded={!isLoading} />

        {/* 2. Social Proof */}
        <Marquee />
        <Work />
        <Testimonial />

        {/* 3. Problem Statement */}
        <ProblemStatement />

        {/* 4. Solution / Value */}
        <Services />

        {/* 5. How It Works */}
        <Process />

        {/* 6. FAQ */}
        <FAQ />

        {/* 7. Final CTA */}
        <div className="relative overflow-hidden bg-surface-white">
          <motion.div
            className="absolute inset-0 w-full h-full stripe-gradient opacity-30 blur-[100px] pointer-events-none z-0"
            animate={{ scale: [1, 1.05, 1], rotate: [0, 1, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="relative z-10">
            <CTA />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

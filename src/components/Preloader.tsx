import { useEffect, useState, useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { LiquidGlassLogoReveal } from '@/components/ui/liquid-glass-logo-reveal';
import content from '@/data/content.json';

interface PreloaderProps {
  onComplete: () => void;
}

// SupaFlow bolt mark matching HeroCoreVisual & public/favicon.svg in vibrant brand pink
const SUPAFLOW_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 46" fill="none">
  <defs>
    <linearGradient id="supaflow-preloader-bolt" x1="4" y1="0" x2="44" y2="46" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FF85B8" />
      <stop offset="55%" stop-color="#FF1F8F" />
      <stop offset="100%" stop-color="#FF477E" />
    </linearGradient>
  </defs>
  <path fill="url(#supaflow-preloader-bolt)" d="M25.946 44.938c-.664.845-2.021.375-2.021-.698V33.937a2.26 2.26 0 0 0-2.262-2.262H10.287c-.92 0-1.456-1.04-.92-1.788l7.48-10.471c1.07-1.497 0-3.578-1.842-3.578H1.237c-.92 0-1.456-1.04-.92-1.788L10.013.474c.214-.297.556-.474.92-.474h28.894c.92 0 1.456 1.04.92 1.788l-7.48 10.471c-1.07 1.498 0 3.579 1.842 3.579h11.377c.943 0 1.473 1.088.89 1.83L25.947 44.94z" />
</svg>`;

export default function Preloader({ onComplete }: PreloaderProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;

  // Gather all critical site images for preloading
  const imagesToLoad = useMemo(() => {
    const urls: string[] = [
      ...content.services.items.map((item) => item.image).filter(Boolean),
      ...content.work.featured.map((item) => item.image).filter(Boolean),
      ...content.process.steps.map((step) => step.image).filter(Boolean),
      ...content.testimonials.list.map((item) => item.avatar).filter(Boolean),
    ];

    return Array.from(new Set(urls));
  }, []);

  const [assetsLoaded, setAssetsLoaded] = useState(() => imagesToLoad.length === 0);
  const [revealDone, setRevealDone] = useState(false);

  useEffect(() => {
    let isCancelled = false;
    if (imagesToLoad.length === 0) return;

    const loadSingleImage = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = async () => {
          try {
            if ('decode' in img) await img.decode();
          } catch {
            // Ignore decode error fallback
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = src;
      });

    Promise.all(imagesToLoad.map(loadSingleImage)).then(() => {
      if (!isCancelled) setAssetsLoaded(true);
    });

    // Fallback timer: 10s max for extreme slow network
    const timer = setTimeout(() => {
      if (!isCancelled) setAssetsLoaded(true);
    }, 10000);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [imagesToLoad]);

  // Dismiss only once both asset preloading and the liquid-glass reveal finish
  useEffect(() => {
    if (assetsLoaded && revealDone) {
      const doneTimer = setTimeout(() => {
        onComplete();
      }, prefersReducedMotion ? 150 : 220);
      return () => clearTimeout(doneTimer);
    }
  }, [assetsLoaded, revealDone, prefersReducedMotion, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6, ease: [0.25, 1, 0.5, 1] } }}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#FAFAFC] text-ink overflow-hidden cursor-wait"
    >
      <LiquidGlassLogoReveal
        svg={SUPAFLOW_LOGO_SVG}
        background="#FAFAFC"
        originalColors
        tileSize={176}
        holdInGlass={0.85}
        reducedMotion={prefersReducedMotion}
        label={`${content.brand.name} logo reveal`}
        onRevealComplete={() => setRevealDone(true)}
        className="h-64 w-64 sm:h-72 sm:w-72"
      />
    </motion.div>
  );
}

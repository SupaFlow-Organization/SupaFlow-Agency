import { useEffect, useState } from 'react';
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
  const [revealDone, setRevealDone] = useState(false);

  // Safety fallback in case WebGL2 reveal callback is delayed
  useEffect(() => {
    const fallback = window.setTimeout(() => setRevealDone(true), 1400);
    return () => window.clearTimeout(fallback);
  }, []);

  useEffect(() => {
    if (!revealDone) return;
    const doneTimer = window.setTimeout(
      onComplete,
      prefersReducedMotion ? 80 : 60,
    );
    return () => window.clearTimeout(doneTimer);
  }, [revealDone, prefersReducedMotion, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } }}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#FAFAFC] text-ink overflow-hidden"
    >
      <LiquidGlassLogoReveal
        svg={SUPAFLOW_LOGO_SVG}
        background="#FAFAFC"
        originalColors
        tileSize={176}
        holdInGlass={0.1}
        reducedMotion={prefersReducedMotion}
        label={`${content.brand.name} logo reveal`}
        onRevealComplete={() => setRevealDone(true)}
        className="h-64 w-64 sm:h-72 sm:w-72"
      />
    </motion.div>
  );
}

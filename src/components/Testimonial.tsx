import { useEffect, useMemo, useRef, useState } from 'react';
import createGlobe from 'cobe';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Quote, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Magnetic, springTransition, useInView } from '../lib/motion';
import { Button } from '@/components/ui/button';
import content from '@/data/content.json';

interface GlobeLocation {
  lat: number;
  lng: number;
  city: string;
  country: string;
}

// Well-spaced global coordinates aligned with each client brand
const CLIENT_LOCATIONS: Record<string, GlobeLocation> = {
  ARC: { lat: 51.5074, lng: -0.1278, city: 'London', country: 'GB' },
  Elevate: { lat: 40.7128, lng: -74.006, city: 'New York', country: 'US' },
  VERDAE: { lat: 25.2048, lng: 55.2708, city: 'Dubai', country: 'AE' },
  'Nexus AI': { lat: 35.6762, lng: 139.6503, city: 'Tokyo', country: 'JP' },
};

const toUnitPoint = (lat: number, lng: number): [number, number, number] => {
  const rLat = (lat * Math.PI) / 180;
  const rLng = (lng * Math.PI) / 180 - Math.PI;
  const cLat = Math.cos(rLat);
  return [-cLat * Math.cos(rLng), Math.sin(rLat), cLat * Math.sin(rLng)];
};

const targetPhiFor = (lat: number, lng: number) => {
  const [x, , z] = toUnitPoint(lat, lng);
  return Math.atan2(-x, z);
};

const wrapAngleDiff = (diff: number) => {
  const twoPi = Math.PI * 2;
  let d = ((diff % twoPi) + twoPi) % twoPi;
  if (d > Math.PI) d -= twoPi;
  return d;
};

const projectToCanvas = (
  lat: number,
  lng: number,
  phi: number,
  theta: number
) => {
  const [x0, y0, z0] = toUnitPoint(lat, lng);
  const cPhi = Math.cos(phi);
  const sPhi = Math.sin(phi);
  const px = cPhi * x0 + sPhi * z0;
  const py = y0;
  const pz = cPhi * z0 - sPhi * x0;

  const r = 0.82;
  const cTheta = Math.cos(theta);
  const sTheta = Math.sin(theta);
  const h = px * r;
  const m = py * r;
  const g = pz * r;
  const b = cTheta * m - sTheta * g;
  const depth = (sTheta * m + cTheta * g) / r; // -1 (back) to +1 (front)

  return {
    xPct: ((h + 1) / 2) * 100,
    yPct: ((-b + 1) / 2) * 100,
    depth,
  };
};

export default function Testimonial() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const layoutRef = useRef<HTMLDivElement>(null);
  const globeBoxRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pinRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lineRef = useRef<SVGLineElement>(null);
  const startDotRef = useRef<SVGCircleElement>(null);
  const endDotRef = useRef<SVGCircleElement>(null);

  const isInView = useInView(sectionRef, { once: true, margin: '-80px' });
  const reduceMotion = useReducedMotion() ?? false;

  const { testimonials, work } = content;
  const stories = useMemo(
    () =>
      testimonials.list.map((item) => ({
        ...item,
        loc:
          CLIENT_LOCATIONS[item.company] || {
            lat: 37.7749,
            lng: -122.4194,
            city: 'San Francisco',
            country: 'US',
          },
      })),
    [testimonials.list]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [webglReady, setWebglReady] = useState(true);

  const initialPhi = targetPhiFor(stories[0].loc.lat, stories[0].loc.lng);
  const activeIndexRef = useRef(0);
  const targetPhiRef = useRef(initialPhi);
  const targetThetaRef = useRef(0.28);
  const phiRef = useRef(initialPhi);
  const thetaRef = useRef(0.28);
  const draggingRef = useRef<{ x: number; y: number } | null>(null);
  const pauseDurationRef = useRef(0);
  const pausedUntilRef = useRef(0);

  const selectIndex = (idx: number, pauseMs = 7000) => {
    const safeIdx = (idx + stories.length) % stories.length;
    activeIndexRef.current = safeIdx;
    setActiveIndex(safeIdx);
    const { lat, lng } = stories[safeIdx].loc;
    targetPhiRef.current = phiRef.current + wrapAngleDiff(targetPhiFor(lat, lng) - phiRef.current);
    targetThetaRef.current = Math.max(-0.35, Math.min(0.45, ((lat * Math.PI) / 180) * 0.45));
    pauseDurationRef.current = pauseMs;
  };

  useEffect(() => {
    const host = canvasHostRef.current;
    const globeBox = globeBoxRef.current;
    if (!host || !globeBox) return;

    // Create canvas imperatively so cobe's wrapper div never conflicts with React StrictMode unmount
    host.innerHTML = '';
    const canvas = document.createElement('canvas');
    canvas.className = 'w-full h-full block cursor-grab active:cursor-grabbing touch-none';
    host.appendChild(canvas);

    const webglOpts = {
      alpha: true,
      stencil: false,
      antialias: true,
      depth: false,
      preserveDrawingBuffer: false,
    };
    const gl = canvas.getContext('webgl2', webglOpts) || canvas.getContext('webgl', webglOpts);
    if (!gl) {
      queueMicrotask(() => setWebglReady(false));
      return () => {
        host.innerHTML = '';
      };
    }

    let size = Math.max(260, globeBox.clientWidth);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: size,
      height: size,
      phi: phiRef.current,
      theta: thetaRef.current,
      dark: 1,
      diffuse: 1.25,
      mapSamples: 14000,
      mapBrightness: 6,
      mapBaseBrightness: 0.08,
      baseColor: [0.22, 0.22, 0.25],
      markerColor: [1, 1, 1],
      glowColor: [0.35, 0.35, 0.42],
      scale: 1,
      markers: [],
      context: webglOpts,
    });

    const resizeObserver = new ResizeObserver(([entry]) => {
      size = Math.max(260, Math.round(entry.contentRect.width));
      globe.update({ width: size, height: size });
    });
    resizeObserver.observe(globeBox);

    let raf = 0;
    let lastAutoAdvance = performance.now();

    const tick = (now: number) => {
      if (pauseDurationRef.current > 0) {
        pausedUntilRef.current = now + pauseDurationRef.current;
        pauseDurationRef.current = 0;
        lastAutoAdvance = now;
      }

      if (!draggingRef.current) {
        if (!reduceMotion && now > pausedUntilRef.current && now - lastAutoAdvance > 5200) {
          lastAutoAdvance = now;
          const nextIdx = (activeIndexRef.current + 1) % stories.length;
          activeIndexRef.current = nextIdx;
          setActiveIndex(nextIdx);
          const { lat, lng } = stories[nextIdx].loc;
          targetPhiRef.current = phiRef.current + wrapAngleDiff(targetPhiFor(lat, lng) - phiRef.current);
          targetThetaRef.current = Math.max(-0.35, Math.min(0.45, ((lat * Math.PI) / 180) * 0.45));
        }
        phiRef.current += (targetPhiRef.current - phiRef.current) * 0.07;
        thetaRef.current += (targetThetaRef.current - thetaRef.current) * 0.07;
      } else {
        lastAutoAdvance = now;
      }

      globe.update({ phi: phiRef.current, theta: thetaRef.current });

      // Update pin overlay transforms & active connector line directly in DOM
      let activePinX = 0;
      let activePinY = 0;
      let bestDepth = -2;
      let bestIdx = activeIndexRef.current;

      stories.forEach((story, idx) => {
        const el = pinRefs.current[idx];
        const { xPct, yPct, depth } = projectToCanvas(
          story.loc.lat,
          story.loc.lng,
          phiRef.current,
          thetaRef.current
        );

        if (depth > bestDepth) {
          bestDepth = depth;
          bestIdx = idx;
        }

        const isActive = idx === activeIndexRef.current;
        if (el) {
          const frontVisible = depth > -0.15;
          const opacity = frontVisible ? 0.35 + Math.max(0, depth) * 0.65 : 0.12;
          const scale = isActive ? 1.18 : 0.72 + Math.max(0, depth) * 0.28;
          el.style.left = `${xPct}%`;
          el.style.top = `${yPct}%`;
          el.style.opacity = `${isActive ? Math.max(opacity, 0.55) : opacity}`;
          el.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(3)})`;
          el.style.zIndex = isActive ? '30' : frontVisible ? '20' : '5';
          el.style.pointerEvents = frontVisible || isActive ? 'auto' : 'none';
        }

        if (isActive && layoutRef.current) {
          const layoutBox = layoutRef.current.getBoundingClientRect();
          const boxRect = globeBox.getBoundingClientRect();
          activePinX = boxRect.left - layoutBox.left + (xPct / 100) * boxRect.width;
          activePinY = boxRect.top - layoutBox.top + (yPct / 100) * boxRect.height;
        }
      });

      // When user drags manually, lock onto whichever customer pin faces the front
      if (draggingRef.current && bestIdx !== activeIndexRef.current) {
        activeIndexRef.current = bestIdx;
        setActiveIndex(bestIdx);
      }

      if (layoutRef.current && cardRef.current && lineRef.current && startDotRef.current && endDotRef.current) {
        const layoutBox = layoutRef.current.getBoundingClientRect();
        const cardBox = cardRef.current.getBoundingClientRect();
        const endX = cardBox.left - layoutBox.left;
        const endY = cardBox.top - layoutBox.top + Math.min(84, cardBox.height * 0.38);

        lineRef.current.setAttribute('x1', `${activePinX}`);
        lineRef.current.setAttribute('y1', `${activePinY}`);
        lineRef.current.setAttribute('x2', `${endX}`);
        lineRef.current.setAttribute('y2', `${endY}`);
        startDotRef.current.setAttribute('cx', `${activePinX}`);
        startDotRef.current.setAttribute('cy', `${activePinY}`);
        endDotRef.current.setAttribute('cx', `${endX}`);
        endDotRef.current.setAttribute('cy', `${endY}`);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      globe.destroy();
      host.innerHTML = '';
    };
  }, [reduceMotion, stories]);

  const active = stories[activeIndex] || stories[0];
  const matchedCaseStudy = work.featured.find(
    (p) => p.title.toLowerCase() === active.company.toLowerCase()
  );

  return (
    <section
      aria-label="Global client testimonials"
      className="dark-section py-24 sm:py-32 bg-ink text-white relative z-10 overflow-hidden px-5 sm:px-8 lg:px-12"
    >
      {/* Ambient radial aura matching active client */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[36rem] h-[36rem] rounded-full blur-[160px] opacity-[0.12] transition-colors duration-700"
        style={{ backgroundColor: active.accentColor }}
      />

      <div ref={sectionRef} className="max-w-[82.5rem] mx-auto relative z-10">
        <div
          ref={layoutRef}
          className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
        >
          {/* Desktop Connector Line from Active Pin to Review Card */}
          <svg
            aria-hidden="true"
            className="hidden lg:block pointer-events-none absolute inset-0 size-full overflow-visible z-20"
          >
            <line
              ref={lineRef}
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
            />
            <circle ref={startDotRef} r="3" fill={active.accentColor} />
            <circle
              ref={endDotRef}
              r="3.5"
              fill="#0A0A0C"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1.25"
            />
          </svg>

          {/* LEFT: Interactive 3D Testimonials Globe */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ ...springTransition, delay: 0.06 }}
            className="lg:col-span-6 flex flex-col items-center"
          >
            <div
              ref={globeBoxRef}
              onPointerDown={(e) => {
                draggingRef.current = { x: e.clientX, y: e.clientY };
                pausedUntilRef.current = performance.now() + 9000;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!draggingRef.current) return;
                const dx = e.clientX - draggingRef.current.x;
                const dy = e.clientY - draggingRef.current.y;
                draggingRef.current = { x: e.clientX, y: e.clientY };
                phiRef.current += dx * 0.008;
                targetPhiRef.current = phiRef.current;
                thetaRef.current = Math.max(-0.45, Math.min(0.55, thetaRef.current + dy * 0.006));
                targetThetaRef.current = thetaRef.current;
              }}
              onPointerUp={() => {
                draggingRef.current = null;
              }}
              onPointerCancel={() => {
                draggingRef.current = null;
              }}
              className="relative w-full max-w-[340px] sm:max-w-[440px] lg:max-w-[490px] aspect-square select-none"
            >
              {/* Soft outer ring glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[9%] rounded-full border border-white/[0.06] shadow-[0_0_80px_-10px_rgba(255,255,255,0.08)]"
              />

              {webglReady ? (
                <div ref={canvasHostRef} className="w-full h-full" />
              ) : (
                <div className="w-full h-full rounded-full border border-white/10 bg-white/[0.02]" />
              )}

              {/* Customer Photo Pins anchored to 3D globe locations */}
              {stories.map((story, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={story.id}
                    ref={(el) => {
                      pinRefs.current[idx] = el;
                    }}
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onMouseEnter={() => selectIndex(idx)}
                    onClick={() => selectIndex(idx)}
                    aria-label={`${story.author} in ${story.loc.city}, ${story.loc.country}`}
                    aria-pressed={isSelected}
                    className="absolute rounded-full p-0.5 transition-[box-shadow] duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    style={{
                      width: isSelected ? '48px' : '38px',
                      height: isSelected ? '48px' : '38px',
                      border: `2px solid ${story.accentColor}`,
                      boxShadow: isSelected
                        ? `0 0 24px ${story.accentColor}80, 0 8px 20px rgba(0,0,0,0.6)`
                        : '0 6px 16px rgba(0,0,0,0.5)',
                      backgroundColor: '#111115',
                    }}
                  >
                    <img
                      src={story.avatar}
                      alt={story.author}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full rounded-full object-cover object-top"
                    />
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* RIGHT: Headline, Stats, CTA & Live Review Card */}
          <div className="lg:col-span-6 flex flex-col">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ ...springTransition, delay: 0.1 }}
              className="mb-7 sm:mb-9"
            >
              <h2 className="text-[clamp(2rem,4.2vw,3.5rem)] font-bold tracking-tight leading-[1.08] mb-5">
                {testimonials.heading}
              </h2>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-white/60 mb-6">
                <span>
                  <strong className="text-white font-semibold">100+</strong> launches
                </span>
                <span className="text-white/20">|</span>
                <span className="inline-flex items-center gap-1.5">
                  <Star className="size-3.5 fill-brand-pink text-brand-pink" />
                  <strong className="text-white font-semibold">5.0</strong> rating
                </span>
                <span className="text-white/20">|</span>
                <span>
                  <strong className="text-white font-semibold">10+</strong> countries
                </span>
              </div>

              <Magnetic strength={0.15} className="inline-block">
                <Button
                  className="bg-white text-ink hover:bg-white/90 group"
                  asChild
                >
                  <Link to="/case-studies">
                    <span>Explore case studies</span>
                    <ArrowRight className="transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-rotate-45" />
                  </Link>
                </Button>
              </Magnetic>
            </motion.div>

            {/* Active Customer Review Card */}
            <div
              ref={cardRef}
              aria-live="polite"
              className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-5 sm:p-8 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)]"
            >
              <div className="flex items-center justify-between gap-2 sm:gap-4 mb-5">
                <div className="min-w-0 flex items-center gap-2 sm:gap-3">
                  <Quote className="size-3.5 sm:size-4 shrink-0 text-white/25" aria-hidden="true" />
                  <span
                    className="whitespace-nowrap px-2 sm:px-2.5 py-0.5 rounded-full text-[9.5px] sm:text-[10px] font-mono uppercase tracking-wider sm:tracking-widest border bg-white/[0.03]"
                    style={{
                      color: active.accentColor,
                      borderColor: `${active.accentColor}45`,
                    }}
                  >
                    {active.metric}
                  </span>
                </div>

                <div className="shrink-0 flex items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => selectIndex(activeIndex - 1)}
                    aria-label="Previous testimonial"
                    className="size-7 rounded-full border border-white/10 hover:border-white/30 hover:bg-white/10 flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="size-3.5" />
                  </button>
                  <span className="whitespace-nowrap font-mono text-[11px] text-white/50 tabular-nums px-0.5 sm:px-1">
                    {activeIndex + 1} / {stories.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => selectIndex(activeIndex + 1)}
                    aria-label="Next testimonial"
                    className="size-7 rounded-full border border-white/10 hover:border-white/30 hover:bg-white/10 flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer"
                  >
                    <ArrowRight className="size-3.5" />
                  </button>
                </div>
              </div>

              {/* Quote slot locked to tallest quote across breakpoints so section height never shifts */}
              <div className="grid mb-6">
                {stories.map((story) => (
                  <blockquote
                    key={story.id}
                    aria-hidden="true"
                    className="col-start-1 row-start-1 invisible pointer-events-none select-none text-sm sm:text-base leading-relaxed font-normal"
                  >
                    “{story.quote}”
                  </blockquote>
                ))}

                <AnimatePresence mode="wait">
                  <motion.blockquote
                    key={active.id}
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="col-start-1 row-start-1 text-sm sm:text-base leading-relaxed text-white/85 font-normal"
                  >
                    “{active.quote}”
                  </motion.blockquote>
                </AnimatePresence>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`${active.id}-author`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="flex items-center justify-between gap-4 pt-4 border-t border-white/10"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={active.avatar}
                      alt={active.author}
                      loading="lazy"
                      decoding="async"
                      className="size-10 rounded-full object-cover object-top border border-white/15 shrink-0"
                      style={{ borderColor: `${active.accentColor}80` }}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">
                        {active.author}
                      </div>
                      <div className="text-xs text-white/50 truncate">
                        {active.role}, {active.company}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs font-medium text-white/70">{active.loc.city}</div>
                    <div className="font-mono text-[10px] text-white/40 uppercase">
                      {matchedCaseStudy ? (
                        <Link
                          to={`/case-studies/${matchedCaseStudy.id}`}
                          className="hover:text-white transition-colors"
                        >
                          {active.loc.country} · Case ↗
                        </Link>
                      ) : (
                        active.loc.country
                      )}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

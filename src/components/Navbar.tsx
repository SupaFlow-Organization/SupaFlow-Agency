import { Icon } from '@iconify/react';
import { useState, useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useMobile } from '../hooks/useMobile';
import { Magnetic, snappyTransition, springTransition } from '../lib/motion';
import { Button } from '@/components/ui/button';
import content from '@/data/content.json';

interface NavbarProps {
  navRef: RefObject<HTMLElement | null>;
}

export default function Navbar({ navRef }: NavbarProps) {
  const isMobile = useMobile(1024);
  const [menuOpen, setMenuOpen] = useState(false);
  const { navbar, brand } = content;
  const menuContainerRef = useRef<HTMLDivElement>(null);

  // Close mobile menu when clicking outside the nav element
  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      const navEl = navRef?.current;
      const menuEl = menuContainerRef.current;
      if (
        navEl &&
        !navEl.contains(e.target as Node) &&
        (!menuEl || !menuEl.contains(e.target as Node))
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen, navRef]);

  return (
    <>
      <nav
        id="navbar"
        ref={navRef}
        aria-label="Main navigation"
        className={`fixed top-0 left-0 w-full z-50 transition-[background-color,border-color,backdrop-filter] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] py-4 sm:py-6 flex justify-between items-center px-5 sm:px-8 lg:px-12 ${menuOpen ? 'bg-white' : ''}`}
      >
        <Link
          to="/"
          className="text-xl font-semibold tracking-tighter z-10 text-ink hover:opacity-80 active:scale-[0.98] transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] rounded-md"
        >
          {brand.name}<span className="text-pink-500">.</span>
        </Link>

        {!isMobile && (
          <div className="flex items-center gap-8 text-sm font-medium text-gray-500 z-10">
            {navbar.menuItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-ink focus-visible:text-ink transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] rounded-sm"
              >
                {item.label}
              </a>
            ))}
          </div>
        )}

        <div className="flex items-center gap-3 z-10">
          <Magnetic strength={0.12}>
            <Button className="group" asChild>
              <Link to="/book-a-call">
                {navbar.cta}
                <Icon
                  icon="solar:arrow-right-linear"
                  width={14}
                  className="transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-rotate-45"
                />
              </Link>
            </Button>
          </Magnetic>

          {isMobile && (
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="w-10 h-10 flex flex-col items-center justify-center gap-1.5 rounded-full border border-black/10 z-10 active:scale-[0.96] transition-transform duration-150 select-none"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <motion.span
                animate={menuOpen ? { rotate: 45, y: 3.5 } : { rotate: 0, y: 0 }}
                transition={springTransition}
                className="w-4 h-[1.5px] bg-ink block"
              />
              <motion.span
                animate={menuOpen ? { rotate: -45, y: -3.5 } : { rotate: 0, y: 0 }}
                transition={springTransition}
                className="w-4 h-[1.5px] bg-ink block"
              />
            </button>
          )}
        </div>

        <AnimatePresence>
          {isMobile && menuOpen && (
            <motion.div
              ref={menuContainerRef}
              id="mobile-menu"
              role="menu"
              initial={{ height: 0, opacity: 0 }}
              animate={{
                height: 'auto',
                opacity: 1,
                transition: { duration: 0.24, ease: [0.32, 0.72, 0, 1] },
              }}
              exit={{
                height: 0,
                opacity: 0,
                transition: { duration: 0.16, ease: [0.23, 1, 0.32, 1] },
              }}
              className="absolute top-full left-0 w-full bg-white/98 backdrop-blur-2xl border-b border-black/5 shadow-[0_20px_60px_rgba(0,0,0,0.08)] overflow-hidden z-50"
            >
              <motion.div
                className="flex flex-col px-6 py-8 gap-1"
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: {},
                  visible: { transition: { staggerChildren: 0.04, delayChildren: 0.04 } },
                }}
              >
                {navbar.menuItems.map((item) => (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    variants={{
                      hidden: { opacity: 0, x: -12 },
                      visible: { opacity: 1, x: 0 },
                    }}
                    transition={snappyTransition}
                    className="flex items-center justify-between py-4 border-b border-black/5 last:border-b-0 group focus-visible:text-brand-pink rounded-md"
                  >
                    <span className="text-lg font-medium text-ink tracking-tight transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-1.5">{item.label}</span>
                    <span className="font-mono text-[0.6rem] text-gray-400 uppercase tracking-widest">{item.num}</span>
                  </motion.a>
                ))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Backdrop shadow layer when mobile menu is open - clicking it closes the menu */}
      <AnimatePresence>
        {isMobile && menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 bg-black/20 backdrop-blur-[2px] z-40 cursor-pointer"
          />
        )}
      </AnimatePresence>
    </>
  );
}

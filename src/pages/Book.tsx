import { useEffect, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Icon } from '@iconify/react';
import Cal, { getCalApi } from '@calcom/embed-react';
import { springTransition, Magnetic } from '@/lib/motion';
import { Button } from '@/components/ui/button';
import CustomCursor from '@/components/CustomCursor';
import Footer from '@/components/Footer';
import { useCustomCursor } from '@/hooks/useInteractions';
import { usePageMeta } from '@/hooks/usePageMeta';
import content from '@/data/content.json';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export default function Book() {
  usePageMeta({
    title: 'Book a Free Strategy Call | SupaFlow',
    description:
      'Schedule a focused 30-minute launch call with SupaFlow to map your scope, fixed pricing, and 5-day website delivery.',
    canonicalPath: '/book-a-call',
  });
  useCustomCursor();
  const { book, brand } = content;
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useEffect(() => {
    (async function () {
      const cal = await getCalApi({ namespace: '30min' });
      cal('ui', { theme: 'light', hideEventTypeDetails: false, layout: 'month_view' });
      cal('on', {
        action: 'bookingSuccessfulV2',
        callback: () => {
          window.gtag?.('event', 'book_call_completed', {
            event_category: 'conversion',
            event_label: '30min_strategy_call',
          });
        },
      });
    })();
  }, []);

  return (
    <div className="min-h-[100dvh] bg-surface">
      <CustomCursor />
      <nav className="fixed top-0 left-0 w-full z-40 py-4 sm:py-6 flex justify-between items-center px-5 sm:px-8 lg:px-12 backdrop-blur-xl bg-white/80 border-b border-black/5">
        <Link to="/" className="text-xl font-semibold tracking-tighter text-ink hover:opacity-80 active:scale-[0.98] transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] rounded-md">
          {brand.name}<span className="text-pink-500">.</span>
        </Link>
        <Magnetic strength={0.15}>
          <Button variant="secondary" asChild className="rounded-full">
            <Link to="/">
              <Icon icon="solar:arrow-left-linear" width={14} />
              {book.backButton}
            </Link>
          </Button>
        </Magnetic>
      </nav>

      <div className="pt-28 sm:pt-32 pb-16 sm:pb-20 px-5 sm:px-8 lg:px-12">
        <div className="max-w-[82.5rem] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={springTransition}
            className="mb-10 sm:mb-14"
          >
            <h1 className="text-[clamp(2rem,5vw,4rem)] font-semibold tracking-tighter max-w-[20ch]">
              {book.heading}
            </h1>
            <p className="text-gray-600 leading-relaxed text-base sm:text-lg max-w-2xl mt-4">
              {book.description}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...springTransition, delay: 0.15 }}
            className="w-full min-h-[700px] cursor-hide-zone"
          >
            {mounted && (
              <Cal
                namespace="30min"
                calLink="supaflow-works/30min"
                className="w-full"
                style={{ width: '100%', height: '100%', minHeight: '700px', overflow: 'scroll' }}
                config={{ layout: 'month_view', useSlotsViewOnSmallScreen: 'true', theme: 'light' }}
              />
            )}
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

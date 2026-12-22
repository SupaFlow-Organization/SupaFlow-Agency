import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Icon } from '@iconify/react';
import { springTransition, Magnetic } from '@/lib/motion';
import { Button } from '@/components/ui/button';
import CustomCursor from '@/components/CustomCursor';
import Footer from '@/components/Footer';
import { useCustomCursor } from '@/hooks/useInteractions';
import { usePageMeta } from '@/hooks/usePageMeta';
import content from '@/data/content.json';

export default function Privacy() {
  usePageMeta({
    title: 'Privacy Policy | SupaFlow',
    description:
      'How SupaFlow collects, uses, stores, and protects your personal information across our website and client engagements.',
    canonicalPath: '/privacy',
  });
  useCustomCursor();
  const { privacy, brand } = content;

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
              Back to home
            </Link>
          </Button>
        </Magnetic>
      </nav>

      <div className="pt-28 sm:pt-32 pb-16 sm:pb-20 px-5 sm:px-8 lg:px-12">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={springTransition}
            className="mb-12 sm:mb-16"
          >
            <h1 className="text-[clamp(2rem,5vw,4rem)] font-semibold tracking-tighter">
              {privacy.heading}
            </h1>
            <p className="text-gray-500 text-sm mt-4 font-mono">
              {privacy.lastUpdated}
            </p>
            <p className="text-gray-600 leading-relaxed text-base sm:text-lg max-w-2xl mt-6">
              {privacy.intro}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...springTransition, delay: 0.15 }}
            className="space-y-10 sm:space-y-12"
          >
            {privacy.sections.map((section, i) => (
              <div key={i} className="border-t border-black/5 pt-8">
                <h2 className="text-lg sm:text-xl font-semibold tracking-tight mb-4">
                  {section.title}
                </h2>
                <div className="text-sm sm:text-base text-gray-600 leading-relaxed whitespace-pre-line">
                  {section.content}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

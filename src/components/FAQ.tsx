import { useState } from 'react';
import { Icon } from '@iconify/react';
import { Minus, Plus, Sparkles } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Reveal } from '../lib/motion';
import content from '@/data/content.json';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQProps {
  heading?: string;
  description?: string;
  items?: FAQItem[];
}

export default function FAQ({ heading, description, items }: FAQProps) {
  const { faq } = content;
  const resolvedHeading = heading ?? faq.heading;
  const resolvedDescription = description ?? faq.description;
  const resolvedItems = items ?? faq.items;
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="py-20 sm:py-32 bg-surface border-t border-black/5 px-5 sm:px-8 lg:px-12"
    >
      <div className="max-w-[82.5rem] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        <Reveal className="lg:col-span-5">
          <h2
            id="faq-heading"
            className="text-[clamp(2rem,4vw,3.25rem)] font-semibold tracking-tight leading-[1.08] text-ink"
          >
            {resolvedHeading}
          </h2>
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed mt-4 max-w-md">
            {resolvedDescription}
          </p>
          <Link
            to="/book-a-call"
            className="inline-flex items-center gap-2 mt-6 text-sm font-medium text-ink hover:text-brand-pink transition-colors duration-150 group"
          >
            Still have a question? Book a quick call
            <Icon
              icon="solar:arrow-right-linear"
              width={14}
              aria-hidden="true"
              className="transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-rotate-45"
            />
          </Link>
        </Reveal>

        {/* Conversational FAQ Chat Accordion (adapted from @anshuman008/faq-chat-accordion) */}
        <div className="lg:col-span-7">
          <div className="flex flex-col gap-3">
            {resolvedItems.map((item, idx) => {
              const isOpen = openIndex === idx;
              const panelId = `faq-panel-${idx}`;

              return (
                <div key={item.question} className="flex flex-col">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-fit max-w-full flex items-center gap-2.5 sm:gap-3 text-left group cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/40 rounded-2xl transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.985]"
                  >
                    <span
                      className={`relative inline-flex items-center rounded-2xl rounded-tl-sm px-4 sm:px-5 py-3 sm:py-3.5 text-sm sm:text-[15px] leading-snug tracking-tight transition-colors duration-200 ${
                        isOpen
                          ? 'bg-black/[0.08] text-ink font-semibold'
                          : 'bg-white border border-black/[0.08] text-ink/85 font-medium group-hover:bg-black/[0.04]'
                      }`}
                    >
                      {item.question}
                      {idx === 0 && (
                        <span
                          aria-hidden="true"
                          className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-brand-pink text-white shadow-sm"
                        >
                          <Sparkles className="size-2.5 fill-current" />
                        </span>
                      )}
                    </span>

                    <span
                      aria-hidden="true"
                      className={`shrink-0 flex size-6 items-center justify-center transition-colors duration-150 ${
                        isOpen ? 'text-ink' : 'text-ink/40 group-hover:text-ink/80'
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="size-4 stroke-[1.75]" />
                      ) : (
                        <Plus className="size-4 stroke-[1.75]" />
                      )}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                        animate={{
                          opacity: 1,
                          height: 'auto',
                          transition: {
                            duration: prefersReducedMotion ? 0 : 0.26,
                            ease: [0.23, 1, 0.32, 1],
                          },
                        }}
                        exit={
                          prefersReducedMotion
                            ? undefined
                            : {
                                opacity: 0,
                                height: 0,
                                transition: { duration: 0.18, ease: [0.23, 1, 0.32, 1] },
                              }
                        }
                        className="overflow-hidden"
                      >
                        <motion.div
                          initial={prefersReducedMotion ? false : { y: 6, scale: 0.98 }}
                          animate={{ y: 0, scale: 1 }}
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.24,
                            ease: [0.23, 1, 0.32, 1],
                          }}
                          className="flex justify-end pt-2.5 pb-1"
                        >
                          <div className="dark-section max-w-[92%] sm:max-w-[82%] rounded-2xl rounded-tr-sm bg-ink text-white px-5 py-4 text-sm sm:text-[15px] leading-relaxed shadow-[0_14px_32px_-16px_rgba(16,24,40,0.35)]">
                            {item.answer}
                          </div>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

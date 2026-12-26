import { useState, useMemo } from 'react';
import { Icon } from '@iconify/react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { ImageWithSkeleton } from '@/components/ui/image-with-skeleton';
import { Reveal, TiltCard, Magnetic, springTransition } from '../lib/motion';
import { getCaseStudyImages, prefetchImages } from '@/lib/prefetch';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import content from '@/data/content.json';

type FeaturedProject = (typeof content.work.featured)[number];

const FILTERS = ['All', 'Brand Identity', 'Web Design', 'Development'] as const;

const getTagVariant = (tag: string): 'orange' | 'pink' | 'purple' | 'blue' | 'secondary' => {
  const t = tag.trim().toLowerCase();
  if (t.includes('brand')) return 'orange';
  if (t.includes('design')) return 'pink';
  if (t.includes('dev') || t.includes('code')) return 'blue';
  return 'purple';
};

const getProjectTags = (project: FeaturedProject) =>
  project.tags || (project.category ? project.category.split(',').map((s) => s.trim()) : []);

export default function Work() {
  const { work } = content;
  const showcaseProjects = useMemo(() => work.featured.slice(0, 4), [work.featured]);

  const [activeFilter, setActiveFilter] = useState<(typeof FILTERS)[number]>('All');
  const [selectedId, setSelectedId] = useState<string>(showcaseProjects[0].id);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return showcaseProjects;
    return showcaseProjects.filter((p) => getProjectTags(p).includes(activeFilter));
  }, [activeFilter, showcaseProjects]);

  const activeProject =
    filteredProjects.find((p) => p.id === selectedId) || filteredProjects[0] || showcaseProjects[0];
  const hoveredProject =
    hoveredId ? filteredProjects.find((p) => p.id === hoveredId) ?? null : null;
  const hoveredIdx = hoveredProject
    ? filteredProjects.findIndex((p) => p.id === hoveredProject.id)
    : -1;

  const activeTags = getProjectTags(activeProject);

  const selectProject = (project: FeaturedProject) => {
    setSelectedId(project.id);
    prefetchImages(getCaseStudyImages(project.id));
  };

  const handleFilterChange = (filter: (typeof FILTERS)[number]) => {
    setActiveFilter(filter);
    setHoveredId(null);
    const nextList =
      filter === 'All'
        ? showcaseProjects
        : showcaseProjects.filter((p) => getProjectTags(p).includes(filter));
    if (nextList.length > 0 && !nextList.some((p) => p.id === selectedId)) {
      setSelectedId(nextList[0].id);
      prefetchImages(getCaseStudyImages(nextList[0].id));
    }
  };

  return (
    <section
      id="work"
      className="min-h-[100svh] flex flex-col justify-center py-24 sm:py-32 bg-surface relative px-5 sm:px-8 lg:px-12"
    >
      <div className="max-w-[82.5rem] mx-auto w-full">
        <Reveal className="mb-8 sm:mb-12 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 sm:gap-6">
          <div>
            <h2 className="text-[clamp(2rem,5vw,4.5rem)] font-semibold tracking-tight">
              {work.heading}
            </h2>
          </div>

          {/* Interactive category filter bar */}
          <div
            role="tablist"
            aria-label="Filter projects by discipline"
            className="inline-flex max-w-full flex-nowrap items-center gap-0.5 sm:gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-full border border-black/10 bg-white/80 p-1 sm:p-1.5 backdrop-blur-sm self-start lg:self-auto"
          >
            {FILTERS.map((filter) => {
              const isSelected = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleFilterChange(filter)}
                  className={`relative shrink-0 whitespace-nowrap px-2.5 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition-colors cursor-pointer ${
                    isSelected ? 'text-white' : 'text-ink/65 hover:text-ink'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="work-filter-pill"
                      transition={springTransition}
                      className="absolute inset-0 rounded-full bg-ink z-0"
                    />
                  )}
                  <span className="relative z-10">{filter}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Interactive 2-column Showcase (adapted from 21st.dev PortfolioProjectsShowcase) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT COLUMN: Compact Active Preview Card */}
          <div className="lg:col-span-5">
            <TiltCard className="bento-card p-2.5 sm:p-3 pb-4">
              <Link
                to={`/case-studies/${activeProject.slug}`}
                onMouseEnter={() => prefetchImages(getCaseStudyImages(activeProject.id))}
                className="block w-full aspect-[7/5] rounded-lg sm:rounded-xl overflow-hidden relative border border-black/5 group"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeProject.id}
                    initial={{ opacity: 0, scale: 0.985 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.985 }}
                    transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                    className="absolute inset-0"
                  >
                    <ImageWithSkeleton
                      src={activeProject.image}
                      alt={activeProject.title}
                      containerClassName="h-full w-full"
                      className="h-full w-full object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
              </Link>

              {/* Minimal project details */}
              <div className="px-1.5 pt-3.5 flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-ink">
                    {activeProject.title}
                  </h3>
                  {activeTags[0] && (
                    <Badge variant={getTagVariant(activeTags[0])}>
                      {activeTags[0]}
                    </Badge>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-gray-500 line-clamp-1 leading-relaxed">
                  {activeProject.description}
                </p>

                <Link
                  to={`/case-studies/${activeProject.slug}`}
                  onMouseEnter={() => prefetchImages(getCaseStudyImages(activeProject.id))}
                  className="mt-1 inline-flex w-fit items-center gap-1 text-xs sm:text-sm font-semibold text-ink hover:text-brand-pink transition-colors group"
                >
                  <span>Explore case study</span>
                  <ArrowRight className="size-3.5 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-rotate-45" />
                </Link>
              </div>
            </TiltCard>
          </div>

          {/* RIGHT COLUMN: Interactive Project Index List + Floating Hover Preview Card */}
          <div className="lg:col-span-7 relative">
            <div className="border-t border-black/10" />
            <ul
              aria-label="Featured projects list"
              onMouseEnter={() => prefetchImages(showcaseProjects.map((p) => p.image))}
              onMouseLeave={() => setHoveredId(null)}
              className="divide-y divide-black/10 m-0 p-0 list-none"
            >
              {filteredProjects.map((project, idx) => {
                const isSelected = project.id === activeProject.id;
                const isHovered = project.id === hoveredId;
                const isHighlighted = isHovered || (hoveredId === null && isSelected);
                const formattedIndex = `(0${idx + 1})`;
                const tags = getProjectTags(project);

                return (
                  <li
                    key={project.id}
                    onMouseEnter={() => {
                      setHoveredId(project.id);
                      prefetchImages([project.image, ...getCaseStudyImages(project.id)]);
                    }}
                    className="group relative flex items-center justify-between gap-3 py-5 sm:py-6"
                  >
                    {isHighlighted && (
                      <motion.span
                        layoutId="work-row-highlight"
                        transition={{ type: 'spring', stiffness: 300, damping: 32, mass: 0.8 }}
                        className="pointer-events-none absolute inset-y-1 -inset-x-3 rounded-2xl bg-black/[0.03]"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => selectProject(project)}
                      aria-pressed={isSelected}
                      className="relative z-10 flex-1 text-left cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/50 rounded-lg py-1"
                    >
                      <motion.div
                        animate={{
                          x: isHighlighted ? 8 : 0,
                          scale: isHighlighted ? 1.02 : 1,
                        }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformOrigin: 'left center' }}
                        className="flex items-baseline gap-2.5 sm:gap-3.5 will-change-transform"
                      >
                        <span
                          className={`text-2xl sm:text-3xl font-medium tracking-tight transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isHighlighted ? 'text-ink' : 'text-ink/65 group-hover:text-ink'
                          }`}
                        >
                          {project.title}
                        </span>
                        <span
                          className={`font-mono text-xs transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0 ${
                            isHighlighted ? 'text-[#BE185D] font-semibold' : 'text-ink/65'
                          }`}
                        >
                          {formattedIndex}
                        </span>
                        <span className="hidden sm:inline-block text-xs text-ink/65 truncate max-w-[16ch] ml-1">
                          {tags[0]}
                        </span>
                      </motion.div>
                    </button>

                    <Link
                      to={`/case-studies/${project.slug}`}
                      onMouseEnter={() => prefetchImages(getCaseStudyImages(project.id))}
                      aria-label={`Open ${project.title} case study`}
                      className={`group/btn relative z-10 shrink-0 size-9 rounded-full border flex items-center justify-center transition-[color,background-color,border-color,opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/50 ${
                        isSelected
                          ? 'border-ink bg-ink text-white scale-105'
                          : isHighlighted
                            ? 'border-ink text-ink opacity-100 scale-105'
                            : 'border-black/10 text-ink/50 hover:border-ink hover:text-ink opacity-70 group-hover:opacity-100 group-hover:scale-105'
                      }`}
                    >
                      <ArrowRight className="size-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:-rotate-45" />
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Desktop Floating Hover Preview Card (from 21st.dev PortfolioProjectsShowcase) */}
            <AnimatePresence>
              {hoveredProject && hoveredProject.id !== activeProject.id && (
                <motion.div
                  key="work-hover-preview"
                  initial={{
                    opacity: 0,
                    scale: 0.9,
                    rotate: -1.5,
                    y: Math.min(hoveredIdx * 76 + 8, Math.max(0, (filteredProjects.length - 1) * 76 - 90)),
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    rotate: -1.5,
                    y: Math.min(hoveredIdx * 76 + 8, Math.max(0, (filteredProjects.length - 1) * 76 - 90)),
                  }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 240, damping: 26, mass: 0.85 }}
                  className="hidden xl:block absolute top-0 right-12 pointer-events-none z-20 w-[230px] will-change-transform"
                >
                  <div className="rounded-2xl p-2 bg-white/95 border border-black/10 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.22)] backdrop-blur-md">
                    <div className="w-full aspect-[7/5] rounded-xl overflow-hidden border border-black/5 bg-surface relative">
                      <AnimatePresence mode="popLayout">
                        <motion.img
                          key={hoveredProject.id}
                          src={hoveredProject.image}
                          alt=""
                          initial={{ opacity: 0, scale: 1.05 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      </AnimatePresence>
                    </div>
                    <div className="px-1.5 pt-2 pb-1 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-ink truncate">
                        {hoveredProject.title}
                      </span>
                      <span className="font-mono text-[10px] text-brand-pink shrink-0">
                        Click to inspect
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom Callout / View all work CTA */}
            <div className="pt-6 sm:pt-8 border-t border-black/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <p className="text-xs sm:text-sm text-gray-500">
                Every launch ships in 5 days with full source code ownership.
              </p>
              <Magnetic strength={0.15}>
                <Button
                  variant="default"
                  size="lg"
                  className="rounded-full px-6 py-5 text-sm font-medium shadow-md group"
                  asChild
                >
                  <Link to="/case-studies">
                    <span>View all {work.featured.length} case studies</span>
                    <Icon
                      icon="solar:arrow-right-linear"
                      width={16}
                      className="ml-2 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-rotate-45"
                    />
                  </Link>
                </Button>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

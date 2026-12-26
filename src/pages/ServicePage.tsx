import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { ArrowRight } from 'lucide-react';
import CustomCursor from '@/components/CustomCursor';
import Navbar from '@/components/Navbar';
import FAQ from '@/components/FAQ';
import CTA from '@/components/CTA';
import Footer from '@/components/Footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ImageWithSkeleton } from '@/components/ui/image-with-skeleton';
import { Reveal, TiltCard, Magnetic } from '@/lib/motion';
import { useCustomCursor, useStickyNav } from '@/hooks/useInteractions';
import { usePageMeta } from '@/hooks/usePageMeta';
import { getCaseStudyImages, prefetchImages } from '@/lib/prefetch';
import content from '@/data/content.json';

type ServiceKey = keyof typeof content.servicePages;

interface ServicePageProps {
  serviceKey: ServiceKey;
}

export default function ServicePage({ serviceKey }: ServicePageProps) {
  const page = content.servicePages[serviceKey];
  const navRef = useStickyNav();
  useCustomCursor();

  usePageMeta({
    title: page.metaTitle,
    description: page.metaDescription,
    canonicalPath: `/services/${page.slug}`,
  });

  const featuredProjects = content.work.featured.filter((p) =>
    page.featuredProjectIds.includes(p.id)
  );

  return (
    <main className="min-h-screen bg-surface">
      <CustomCursor />
      <Navbar navRef={navRef} />

      <section className="pt-28 sm:pt-36 pb-16 sm:pb-24 px-5 sm:px-8 lg:px-12 max-w-[82.5rem] mx-auto">
        <Reveal>
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <Badge variant="pink">{page.badge}</Badge>
            <span className="font-mono text-xs text-gray-500 uppercase tracking-widest">
              5-Day Sprint · Fixed Scope
            </span>
          </div>

          <h1 className="text-[clamp(2.25rem,5.5vw,4.5rem)] font-semibold tracking-tighter leading-[1.04] text-ink max-w-[18ch] mb-6">
            {page.h1}
          </h1>

          <p className="text-gray-600 text-base sm:text-lg leading-relaxed max-w-2xl mb-8">
            {page.intro}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-12 sm:mb-16">
            <Magnetic strength={0.15} className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto h-12 px-7 group" asChild>
                <Link to="/book-a-call">
                  Book a free strategy call
                  <Icon
                    icon="solar:arrow-right-linear"
                    width={16}
                    className="transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-rotate-45"
                  />
                </Link>
              </Button>
            </Magnetic>
            <Magnetic strength={0.15} className="w-full sm:w-auto">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto h-12 px-7 ring-black/20 bg-white/80" asChild>
                <Link to="/case-studies">View case studies</Link>
              </Button>
            </Magnetic>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {page.highlights.map((item) => (
              <div
                key={item.value}
                className="rounded-2xl border border-black/[0.08] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
              >
                <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink mb-1">
                  {item.value}
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{item.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="py-16 sm:py-24 px-5 sm:px-8 lg:px-12 border-t border-black/5 bg-white">
        <div className="max-w-[82.5rem] mx-auto">
          <Reveal className="mb-10 sm:mb-14">
            <h2 className="text-[clamp(1.75rem,4vw,3.25rem)] font-semibold tracking-tight leading-[1.08] text-ink max-w-2xl">
              {page.deliverablesHeading}
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {page.deliverables.map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border border-black/[0.08] bg-surface p-6 sm:p-8"
              >
                <span className="font-mono text-xs uppercase tracking-widest text-brand-pink">
                  {item.day}
                </span>
                <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink mt-2 mb-3">
                  {item.title}
                </h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24 px-5 sm:px-8 lg:px-12 border-t border-black/5 bg-surface">
        <div className="max-w-[82.5rem] mx-auto">
          <Reveal className="mb-10">
            <h2 className="text-[clamp(1.75rem,4vw,3rem)] font-semibold tracking-tight leading-[1.1] text-ink max-w-2xl">
              {page.comparisonHeading}
            </h2>
          </Reveal>

          <div className="overflow-x-auto rounded-2xl border border-black/[0.08] bg-white">
            <table className="w-full text-left border-collapse min-w-[540px]">
              <thead>
                <tr className="border-b border-black/10 text-xs font-mono uppercase tracking-wider text-gray-500">
                  <th className="p-5">Area</th>
                  <th className="p-5">Traditional Agency</th>
                  <th className="p-5 text-ink">With SupaFlow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] text-sm sm:text-base">
                {page.comparisonRows.map((row) => (
                  <tr key={row.topic}>
                    <td className="p-5 font-medium text-ink">{row.topic}</td>
                    <td className="p-5 text-gray-500">{row.traditional}</td>
                    <td className="p-5 font-medium text-ink">{row.supaflow}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24 px-5 sm:px-8 lg:px-12 border-t border-black/5 bg-white">
        <div className="max-w-[82.5rem] mx-auto">
          <Reveal className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="text-[clamp(1.75rem,4vw,3rem)] font-semibold tracking-tight text-ink">
              Selected launches.
            </h2>
            <Link
              to="/case-studies"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-brand-pink transition-colors"
            >
              View all case studies
              <ArrowRight className="size-4" />
            </Link>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {featuredProjects.map((project) => (
              <Link
                key={project.id}
                to={`/case-studies/${project.slug}`}
                onMouseEnter={() => prefetchImages(getCaseStudyImages(project.id))}
              >
                <TiltCard className="bento-card p-3 sm:p-4 pb-6 sm:pb-8 group cursor-pointer h-full flex flex-col justify-between">
                  <div>
                    <div className="w-full aspect-[7/5] rounded-lg sm:rounded-xl mb-4 sm:mb-6 overflow-hidden relative border border-black/5">
                      <ImageWithSkeleton
                        src={project.image}
                        alt={project.title}
                        containerClassName="h-full w-full"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <div className="px-2 sm:px-4">
                      <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink">
                        {project.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed">
                        {project.description}
                      </p>
                    </div>
                  </div>
                </TiltCard>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <FAQ items={page.faqs} />

      <CTA showGradient />
      <Footer />
    </main>
  );
}

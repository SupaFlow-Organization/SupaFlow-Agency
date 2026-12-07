import { InfiniteRibbon } from '@/components/ui/infinite-ribbon';
import content from '@/data/content.json';

function RibbonItems() {
  return (
    <>
      {content.marquee.map((item, i) => (
        <span key={i} className="inline-flex items-center">
          <span>{item}</span>
          <span className="mx-4 text-brand-pink" aria-hidden="true">
            •
          </span>
        </span>
      ))}
    </>
  );
}

export default function Marquee() {
  return (
    <div
      className="relative z-10 w-full overflow-hidden py-8 sm:py-10 lg:py-14 mt-2 sm:mt-4 flex items-center justify-center"
      role="marquee"
      aria-label="Services offered"
    >
      <span className="sr-only">{content.marquee.join(', ')}</span>

      <InfiniteRibbon
        duration={36}
        rotation={0}
        className="absolute py-1.5 sm:py-2 lg:py-3 rotate-[4.2deg] sm:rotate-[3deg] lg:rotate-[2.2deg] bg-white text-ink/80 border-y border-black/10 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.08)]"
      >
        <RibbonItems />
      </InfiniteRibbon>

      <InfiniteRibbon
        duration={36}
        reverse
        rotation={0}
        className="dark-section relative py-1.5 sm:py-2 lg:py-3 -rotate-[4.2deg] sm:-rotate-[3deg] lg:-rotate-[2.2deg] bg-ink text-white border-y border-white/10 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.35)]"
      >
        <RibbonItems />
      </InfiniteRibbon>
    </div>
  );
}

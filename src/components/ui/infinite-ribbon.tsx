import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface InfiniteRibbonProps {
  repeat?: number;
  duration?: number;
  reverse?: boolean;
  rotation?: number;
  children: ReactNode;
  className?: string;
}

/**
 * Tilted infinite-scroll text ribbon (adapted from @lyanchouss / @edwinvakayil infinite-ribbon).
 * Oversizes horizontally inside its overflow-hidden parent so angled corners never expose gaps.
 */
export function InfiniteRibbon({
  repeat = 4,
  duration = 32,
  reverse = false,
  rotation = 0,
  children,
  className,
}: InfiniteRibbonProps) {
  const repeatCount = Math.max(1, Math.floor(repeat));
  const animationName = reverse ? 'infinite-ribbon-reverse' : 'infinite-ribbon';

  return (
    <div
      className={cn('w-[110%] shrink-0 overflow-hidden py-2.5 sm:py-3', className)}
      style={rotation ? { transform: `rotate(${rotation}deg)` } : undefined}
    >
      <div
        aria-hidden="true"
        className="infinite-ribbon-track flex w-max whitespace-nowrap font-mono text-xs sm:text-[13px] font-medium uppercase tracking-[0.14em]"
        style={
          {
            '--ribbon-duration': `${Math.max(0.1, duration)}s`,
            animation: `${animationName} var(--ribbon-duration) linear infinite`,
          } as CSSProperties
        }
      >
        {Array.from({ length: repeatCount * 2 }, (_, index) => (
          <span className="mr-8 inline-flex items-center select-none" key={index}>
            {children}
          </span>
        ))}
      </div>
    </div>
  );
}

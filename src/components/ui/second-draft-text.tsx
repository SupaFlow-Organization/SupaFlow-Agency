import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';

type Seg = { text: string; kind: 'plain' | 'struck' | 'final' };

export interface SecondDraftTextProps {
  /** Leading text before the struck draft word, e.g. "Launch in". */
  lead?: string;
  /** Draft word that gets struck through in pen, e.g. "months". */
  struckWord?: string;
  /** Final emphasized word with underline flourish, e.g. "days". */
  finalWord?: string;
  /** Trailing punctuation after the final word, e.g. ".". */
  punctuation?: string;
  /** Optional second line revealed cleanly as the final word lands. */
  after?: ReactNode;
  /** Gate start until parent entrance/preloader finishes. */
  active?: boolean;
  /** Fires once when the headline reveal finishes. */
  onRevealComplete?: () => void;
  className?: string;
}

const pace = (ch: string, prev: string) => {
  let ms = 36 + Math.random() * 32;
  if (prev === ' ') ms += 24 + Math.random() * 30;
  if (/[,.—]/.test(prev)) ms += 140;
  if (ch === ' ') ms *= 0.7;
  return ms;
};

/**
 * Second Draft headline effect (adapted from @ham7a311/second-draft-text, MIT).
 * Types the initial claim, strikes the old timeframe through in pen, and settles
 * onto the final emphasized word with a hand-drawn flourish and zero layout shift.
 */
export function SecondDraftText({
  lead = 'Launch in',
  struckWord = 'months',
  finalWord = 'days',
  punctuation = '.',
  after,
  active = true,
  onRevealComplete,
  className = '',
}: SecondDraftTextProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const completeRef = useRef(onRevealComplete);
  const [segs, setSegs] = useState<Seg[]>([]);
  const [typing, setTyping] = useState(false);
  const [flourish, setFlourish] = useState(false);
  const [showAfter, setShowAfter] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    completeRef.current = onRevealComplete;
  }, [onRevealComplete]);

  useEffect(() => {
    if (!active) return;
    if (prefersReducedMotion) {
      const id = window.setTimeout(() => completeRef.current?.(), 0);
      return () => clearTimeout(id);
    }

    const signal = { off: false };
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        const timer = window.setTimeout(() => {
          if (signal.off) reject(new Error('cancelled'));
          else resolve();
        }, ms);
        if (signal.off) {
          clearTimeout(timer);
          reject(new Error('cancelled'));
        }
      });

    const doc: Seg[] = [];
    const push = () => setSegs(doc.map((x) => ({ ...x })));

    const type = async (text: string, kind: Seg['kind'] = 'plain', slow = 1) => {
      setTyping(true);
      if (!doc.length || doc[doc.length - 1].kind !== kind) {
        doc.push({ text: '', kind });
      }
      const seg = doc[doc.length - 1];
      for (let i = 0; i < text.length; i++) {
        await wait(pace(text[i], i ? text[i - 1] : seg.text.slice(-1) || ' ') * slow);
        seg.text += text[i];
        push();
      }
      setTyping(false);
    };

    const run = async () => {
      try {
        await wait(140);
        setSegs([]);
        setFlourish(false);
        setShowAfter(false);
        setDone(false);

        await type(`${lead} `);
        doc.push({ text: '', kind: 'plain' });
        await type(struckWord);
        await wait(460);

        // Strike through the old word in pen
        doc[doc.length - 1].kind = 'struck';
        push();

        await wait(420);
        await type(' ');
        setShowAfter(true);
        await type(finalWord, 'final', 1.45);
        if (punctuation) await type(punctuation);
        await wait(160);
        setFlourish(true);
        setDone(true);
        completeRef.current?.();
      } catch {
        // Cancelled on unmount or prop change
      }
    };

    void run();
    return () => {
      signal.off = true;
    };
  }, [active, prefersReducedMotion, lead, struckWord, finalWord, punctuation]);

  const displayedSegs: Seg[] = prefersReducedMotion
    ? [
        { text: `${lead} `, kind: 'plain' },
        { text: struckWord, kind: 'struck' },
        { text: ' ', kind: 'plain' },
        { text: finalWord, kind: 'final' },
        ...(punctuation ? [{ text: punctuation, kind: 'plain' as const }] : []),
      ]
    : segs;

  const displayedFlourish = prefersReducedMotion || flourish;
  const displayedAfter = prefersReducedMotion || showAfter;

  const renderSegments = (list: Seg[]) =>
    list.map((seg, idx) => {
      if (seg.kind === 'struck') {
        return (
          <span
            key={idx}
            className="relative inline-block text-[0.82em] font-medium text-ink/35 transition-colors duration-300"
          >
            {seg.text}
            <svg
              viewBox="0 0 100 20"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="sd-pen-stroke pointer-events-none absolute left-[-4%] top-[0.34em] h-[0.42em] w-[108%] overflow-visible"
            >
              <path
                d="M2 13 C 22 10, 40 12, 60 9 S 88 8, 98 6"
                fill="none"
                stroke="#FF1F8F"
                strokeWidth="2.8"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </span>
        );
      }

      if (seg.kind === 'final') {
        return (
          <span key={idx} className="relative inline-block italic text-brand-pink">
            {seg.text}
            {displayedFlourish && (
              <svg
                viewBox="0 0 120 24"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="sd-pen-flourish pointer-events-none absolute left-[-2%] top-[0.9em] h-[0.26em] w-[106%] overflow-visible"
              >
                <path
                  d="M3 9 C 30 15, 70 15, 104 8 C 112 6, 117 5, 116 10 C 114 16, 96 18, 84 15"
                  fill="none"
                  stroke="#FF1F8F"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            )}
          </span>
        );
      }

      return <Fragment key={idx}>{seg.text}</Fragment>;
    });

  return (
    <span className={`grid ${className}`}>
      <span className="sr-only">
        {lead} {finalWord}
        {punctuation} {after}
      </span>

      {/* Invisible settled layout ghost to prevent any vertical shift while typing */}
      <span aria-hidden="true" className="col-start-1 row-start-1 invisible pointer-events-none select-none">
        <span className="block whitespace-nowrap">
          {lead} <span className="text-[0.82em] font-medium">{struckWord}</span>{' '}
          <span className="italic">{finalWord}</span>
          {punctuation}
        </span>
        {after && <span className="block whitespace-nowrap mt-1.5">{after}</span>}
      </span>

      <span aria-hidden="true" className="col-start-1 row-start-1">
        <span className="block whitespace-nowrap">
          {renderSegments(displayedSegs)}
          {!prefersReducedMotion && active && (
            <span
              data-typing={typing ? 'true' : undefined}
              data-done={done ? 'true' : undefined}
              className="sd-caret ml-[0.04em] inline-block h-[0.88em] w-[0.06em] min-w-[2.5px] translate-y-[0.08em] rounded-[1px] bg-ink"
            />
          )}
        </span>
        {after && (
          <span
            className={`block whitespace-nowrap mt-1.5 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              displayedAfter ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            }`}
          >
            {after}
          </span>
        )}
      </span>
    </span>
  );
}

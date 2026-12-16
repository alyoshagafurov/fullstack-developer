'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Arrow } from '@/components/home/parts';

/*
 * The screen both Mini App forms stand on, in the site's look: cream, black,
 * one question per screen in Montserrat ExtraBold, the action at the bottom.
 *
 * The one cherry thing on it is the brand's dot. It walks along the steps as
 * they are answered and, when the form is sent, opens into the big disc on
 * the closing screen (`Disc`) — one shape with one `layoutId`.
 *
 * `text-base` on fields is not a style choice: under 16px iOS zooms the page
 * when a field takes focus, and a Mini App has no address bar to zoom back.
 */

const gutterTop = 'calc(1.25rem + var(--tg-top))';
const gutterBottom = 'calc(1.25rem + var(--tg-bottom))';
const footerBottom = 'calc(0.75rem + var(--tg-bottom))';

/** The brand's curve (app/tokens.css, --ease-dot). */
const ease = [0.65, 0, 0.15, 1] as const;

export const box =
  'w-full rounded-[16px] border border-seam-2 bg-transparent px-4 py-3.5 text-left text-base leading-relaxed text-bone outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-bone-3 focus:border-bone focus:shadow-[inset_0_0_0_1px_var(--ink)]';

/** The button that moves the form forward: a black pill with a cream circle, as on the site. */
export function Primary({ children, disabled }: { children: React.ReactNode; disabled?: boolean }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="flex w-full items-center justify-between gap-4 rounded-full bg-bone py-2 pr-2 pl-7 text-[1.0625rem] font-semibold text-wall transition-[scale,opacity] duration-200 active:scale-[0.98] disabled:opacity-50 motion-reduce:active:scale-100"
    >
      {children}
      <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-wall text-bone">
        <Arrow />
      </span>
    </button>
  );
}

export const secondary =
  'inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-bone px-6 py-2 text-base leading-tight font-semibold text-balance text-wall transition-[scale] duration-200 active:scale-[0.98] motion-reduce:active:scale-100';

export const quiet =
  'min-h-11 rounded-full px-4 text-base text-bone-2 underline-offset-4 transition-colors hover:text-bone hover:underline active:opacity-60';

/* A choice. Picked, it fills with black; a press gives under the finger. */
function chip(selected: boolean): string {
  return `relative flex min-h-14 w-full items-center justify-between gap-3 rounded-[20px] border px-5 py-3 text-left text-base font-semibold transition-[background-color,border-color,color,scale] duration-200 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 ${
    selected ? 'border-bone bg-bone text-wall' : 'border-seam-2 text-bone hover:border-bone active:bg-wall-2'
  }`;
}

function Tick({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid size-6 shrink-0 place-items-center rounded-full transition-colors duration-150 ${
        on ? 'bg-wall text-bone' : 'border border-seam-2 text-transparent'
      }`}
    >
      <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2.5 6.2 5 8.5l4.5-5" />
      </svg>
    </span>
  );
}

/** A tile with its label, an optional line under it, and the tick. */
export function Choice({
  selected,
  label,
  note,
  onPick,
  className = '',
}: {
  selected: boolean;
  label: string;
  note?: string;
  onPick: () => void;
  className?: string;
}) {
  return (
    <button type="button" aria-pressed={selected} onClick={onPick} className={`${chip(selected)} ${className}`}>
      <span className="min-w-0">
        <span className="block">{label}</span>
        {note && <span className={`mt-0.5 block text-sm font-medium ${selected ? 'text-wall/75' : 'text-bone-2'}`}>{note}</span>}
      </span>
      <Tick on={selected} />
    </button>
  );
}

export const question =
  'block font-display text-[clamp(1.875rem,8.6vw,2.75rem)] leading-[1.04] font-bold tracking-[-0.035em] text-balance text-bone';

export const hint = 'mt-3 block text-base leading-relaxed text-bone-2';

/** A complaint about one answer, in the brand's ink: weight, not a colour, makes it loud. */
export const problem = 'mt-3 text-[0.9375rem] font-semibold text-bone';

/** The dot, arrived: the disc behind what the closing screen shows. */
export function Disc({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto grid size-[min(68vw,17rem)] place-items-center">
      <motion.span
        layoutId="mini-dot"
        transition={{ duration: 0.9, ease }}
        className="absolute inset-0 bg-[#651815]"
        style={{ borderRadius: 9999 }}
      />
      <span className="relative text-[#faf5ed]">{children}</span>
    </div>
  );
}

export function MiniStage({
  eyebrow,
  step,
  total,
  strip,
  quietDot = false,
  children,
  footer,
}: {
  /** What this screen is: «Заявка», «Отзыв». */
  eyebrow: string;
  /** Zero-based. Left out once there are no questions left to answer. */
  step?: number;
  total: number;
  /** One quiet line under the progress, above the question. */
  strip?: React.ReactNode;
  /** The screen has a cherry thing of its own, so the dot turns black. */
  quietDot?: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const at = step ?? total - 1;
  const counted = `${at + 1} из ${total}`;
  const reach = `${(at / (total - 1)) * 100}%`;
  const reduce = useReducedMotion();
  return (
    <div
      data-mini="client"
      className="relative flex flex-col bg-wall text-bone"
      style={{
        minHeight: 'var(--tg-viewport-stable-height, 100svh)',
        paddingTop: gutterTop,
        paddingBottom: footer ? 0 : gutterBottom,
      }}
    >
      <header className="mx-auto w-full max-w-[36rem] shrink-0 px-5">
        <div className="flex items-baseline justify-between">
          <span className="text-[1.0625rem] font-bold tracking-[-0.02em]">{eyebrow}</span>
          {step !== undefined && (
            <span aria-hidden className="figures text-[0.9375rem] text-bone-2">
              <span className="text-bone">{at + 1}</span> / {total}
            </span>
          )}
        </div>
        {step !== undefined && (
          <div
            className="m-track mt-4"
            role="progressbar"
            aria-label={eyebrow}
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={at + 1}
            // Said as «2 из 5», not as a percentage.
            aria-valuetext={counted}
          >
            <i style={{ width: reach }} />
            <span className="m-seat" style={{ left: reach }}>
              <motion.span
                layoutId="mini-dot"
                layoutDependency={step}
                transition={reduce ? { duration: 0 } : { duration: 0.6, ease }}
                className="m-dot"
                data-quiet={quietDot || undefined}
                style={{ borderRadius: 9999 }}
              />
            </span>
          </div>
        )}
        {strip && <div className="mt-4">{strip}</div>}
      </header>

      {/*
        * The questions sit high, under the progress; the closing screen, with
        * nothing left to ask, sits in the middle.
        */}
      <div
        className={`relative mx-auto flex w-full max-w-[36rem] flex-1 flex-col px-5 pb-8 ${
          step === undefined ? 'justify-center pt-6' : 'pt-[5svh]'
        }`}
      >
        {step === undefined ? (
          children
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={reduce ? false : { opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {footer && (
        <div className="sticky bottom-0 z-10 shrink-0 bg-wall pt-3" style={{ paddingBottom: footerBottom }}>
          <div className="mx-auto max-w-[36rem] px-5">{footer}</div>
        </div>
      )}
    </div>
  );
}

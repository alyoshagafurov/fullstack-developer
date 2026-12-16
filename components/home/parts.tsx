'use client';

/* The pieces of the home page that the Telegram Mini App's first screen is built from too. */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { animate, useInView } from 'motion/react';
import { Logo } from '@/components/ui/Logo';
import { useRow } from '@/components/home/useRow';
import { RowNav } from '@/components/home/RowNav';

export type Work = {
  id: string;
  /** The site's own header colour, behind the phone's status bar. */
  top: string;
  concept: boolean;
  year: string | null;
  href: string | null;
  external: boolean;
  /** The owner's own covers from Figma, when they exist in public/covers/. */
  cover: { desktop: string | null; mobile: string | null };
};

// the brand's curve: slow start, quick middle, soft stop (app/tokens.css, --ease-dot)
export const ease = [0.65, 0, 0.15, 1] as const;

export function Arrow({ external }: { external?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      {external ? <path d="M7 17 17 7M8 7h9v9" /> : <path d="M5 12h14M13 6l6 6-6 6" />}
    </svg>
  );
}
/**
 * «сказал — сделал.» over the cherry disc, as on the owner's poster.
 *
 * Two copies of the phrase lie exactly on top of each other: black on the
 * page, and cream inside a cherry layer cut to a circle by clip-path. Where
 * the circle crosses a letter, the letter changes colour. As the page opens
 * the circle grows out of a dot (studio.css, p-disc).
 */
export function Slogan({ lines }: { lines: [string, string] }) {
  const words = (
    <span className="p-words">
      <span>{lines[0]}</span>
      <span>{lines[1]}</span>
    </span>
  );
  return (
    <>
      <p className="p-layer">{words}</p>
      <div className="p-layer p-disc" aria-hidden>
        {words}
      </div>
    </>
  );
}

/**
 * The works, side by side. Scrolling down goes straight past; to look through
 * them you swipe, drag, scroll sideways or press the arrows.
 */
export function Rail({
  count,
  head,
  children,
  intro,
  t,
}: {
  count: number;
  head: ReactNode;
  intro: ReactNode;
  children: ReactNode;
  t: (r: string, e: string, g: string) => string;
}) {
  const row = useRow(count);
  return (
    <section id="work" className="h-sec" aria-label={t('Работы', 'Work', 'Корҳо')}>
      <div className="s-wrap h-head">
        {head}
      </div>
      {intro}
      <div className="s-wrap h-tools">
        <RowNav at={row.at} count={count} go={row.go} className="h-nav" labels={[t('Назад', 'Previous', 'Пеш'), t('Дальше', 'Next', 'Баъдӣ')]} />
      </div>
      <div ref={row.ref} className="h-track">
        {children}
      </div>
      <div className="s-wrap h-bar" aria-hidden>
        <i style={{ transform: `scaleX(${Math.max(0.04, row.progress)})` }} />
      </div>
    </section>
  );
}

/**
 * A screen that scrolls by itself: one tall picture of the real site moved
 * inside the glass by CSS (see .c-scroll), only while the card is in view.
 * Its first screen, a small file, lies underneath, so the glass is never
 * empty on a slow connection; the scroll starts once the tall one is here.
 */
function Screen({ id, size, alt }: { id: string; size: 'desktop' | 'phone'; alt: string }) {
  const tall = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState(false);
  // a cached picture can finish before React is there to hear it
  useEffect(() => {
    if (tall.current?.complete && tall.current.naturalHeight > 1) setReady(true);
  }, []);
  return (
    <div className={'c-screen' + (ready ? ' ready' : '')}>
      <img className="c-first" src={`/cases/top/${id}-${size}.webp`} alt="" loading="lazy" decoding="async" />
      <picture>
        {/* no laptop on a phone (studio.css), so its picture is not fetched there */}
        {size === 'desktop' && (
          <source media="(max-width: 700px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
        )}
        <img
          ref={tall}
          className="c-scroll"
          src={`/cases/long/${id}-${size}.webp`}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setReady(true)}
        />
      </picture>
    </div>
  );
}

/** The cover of one project: the owner's own image, or a laptop and a phone with the live site on them. */
export function Cover({ work, title }: { work: Work; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { amount: 0.35 });
  const { desktop, mobile } = work.cover;
  if (desktop || mobile) {
    return (
      <picture>
        {mobile && <source media="(max-width: 760px)" srcSet={mobile} />}
        <img className="c-cover" src={desktop ?? mobile ?? ''} alt={title} loading="lazy" />
      </picture>
    );
  }
  return (
    <div ref={box} className={'c-devices' + (seen ? ' play' : '')} style={{ '--top': work.top } as React.CSSProperties}>
      <div className="c-laptop">
        <div className="c-lid">
          <Screen id={work.id} size="desktop" alt={title} />
        </div>
        <div className="c-base" />
      </div>
      <div className="c-phone">
        <Screen id={work.id} size="phone" alt="" />
      </div>
    </div>
  );
}

/** A number that counts up once it scrolls into view; the final value is in the HTML from the start. */
export function Count({ to, still }: { to: number; still: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  useEffect(() => {
    const el = ref.current;
    if (!seen || still || !el) return;
    // it keeps the width of the final number: the sign beside it stands still
    const { style } = el;
    const free = () => (style.display = style.width = style.textAlign = '');
    const { width } = el.getBoundingClientRect();
    Object.assign(style, { display: 'inline-block', width: `${width}px`, textAlign: 'right' });
    const run = animate(0, to, { duration: 1.6, ease, onUpdate: (v) => (el.textContent = String(Math.round(v))), onComplete: free });
    return () => {
      run.stop();
      free();
    };
  }, [seen, still, to]);
  return <span ref={ref}>{to}</span>;
}

/** The last frame of everything the brand makes: the logo, and the live dot drops into it. */
export function End({ line }: { line: string }) {
  return (
    <section className="e-sec">
      <div className="s-wrap">
        <Logo className="" />
        <p>{line}</p>
      </div>
    </section>
  );
}

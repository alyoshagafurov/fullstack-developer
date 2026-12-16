'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/*
 * The brand's dot, alive: one cherry shape that turns from one thing into the
 * next as the reader goes down the home page.
 *
 *   hero     the big disc behind «сказал — сделал.»
 *   facts    the plus of «60+»
 *   work     a plaque with «сделано.» in it, beside the heading
 *   percent  the percent sign of «50%»
 *   about    a soft blot behind the photograph
 *   call     another one behind the second photograph
 *   reviews  the stars of the review in front
 *   ask      the disc under the arrow of «Оставить заявку»
 *   end      the dot of the big logo
 *
 * It is not tied to the scroll. A section's content reaching its line on the
 * screen starts the change, and the change plays itself out in under a second.
 * A new one always replaces the one still running, from wherever the shape is.
 *
 * The shape is drawn in page coordinates, so at rest the browser scrolls it
 * together with what it belongs to and no script runs. Its targets are real
 * elements ([data-stop]), measured again whenever the page changes size.
 *
 * Letters under it change colour as on the poster: two copies lie one on the
 * other (studio.css, .d-flip and .d-dot), difference with cream and lighten
 * with cherry. With reduced motion none of this runs; CSS draws every state
 * in its own place.
 */
gsap.registerPlugin(ScrollTrigger);

type At = 'hero' | 'facts' | 'work' | 'percent' | 'about' | 'call' | 'reviews' | 'ask' | 'end';
type Box = { x: number; y: number; w: number; h: number };
type State = { at: At; seat: Element; from: number };
type Point = readonly [number, number];

const EASE = 'power3.inOut';

/** `sign`: the children are a real character of the text, not decoration. */
export function Stop({ at, sign, children }: { at: At; sign?: boolean; children?: React.ReactNode }) {
  return (
    <i className={'d-stop d-' + at} data-stop={at} aria-hidden={sign ? undefined : true}>
      {children}
    </i>
  );
}

/*
 * Every shape is the same SIDES curves in SOLIDS + HOLES closed outlines, so
 * turning one into another is moving points. A plain shape is its outline laid
 * five times on itself; the stars are five apart; the percent sign is two
 * rings with a hole in each and a slash.
 */
const SIDES = 24;
const SOLIDS = 5;
type Curve = [Point, Point, Point, Point];

const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const far = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const side = (a: Point, b: Point): Curve => [a, mix(a, b, 1 / 3), mix(a, b, 2 / 3), b];
const polygon = (p: readonly Point[]): Curve[] => p.map((a, i) => side(a, p[(i + 1) % p.length]));

/** The same outline in exactly SIDES curves, from its top middle on. */
function even(curves: Curve[]): number[] {
  const long = curves.filter((c) => far(c[0], c[3]) > 0.01);
  if (!long.length) return Array.from({ length: 2 + SIDES * 6 }, (_, i) => curves[0][0][i % 2]);
  const cuts = long.map(() => 1);
  for (let left = SIDES - long.length; left > 0; left--) {
    let most = 0;
    long.forEach((c, i) => {
      if (far(c[0], c[3]) / cuts[i] > far(long[most][0], long[most][3]) / cuts[most] + 1e-6) most = i;
    });
    cuts[most]++;
  }
  const out: Curve[] = [];
  long.forEach((curve, i) => {
    let rest = curve;
    for (let k = cuts[i]; k > 1; k--) {
      const t = 1 / k;
      const [a, b, c, d] = rest;
      const ab = mix(a, b, t);
      const bc = mix(b, c, t);
      const cd = mix(c, d, t);
      const abc = mix(ab, bc, t);
      const bcd = mix(bc, cd, t);
      const on = mix(abc, bcd, t);
      out.push([a, ab, abc, on]);
      rest = [on, bcd, cd, d];
    }
    out.push(rest);
  });
  const xs = out.map((c) => c[0][0]);
  const ys = out.map((c) => c[0][1]);
  const top: Point = [(Math.min(...xs) + Math.max(...xs)) / 2, Math.min(...ys)];
  let first = 0;
  out.forEach((c, i) => {
    if (far(c[0], top) < far(out[first][0], top)) first = i;
  });
  const turned = [...out.slice(first), ...out.slice(0, first)];
  return [...turned[0][0], ...turned.flatMap((c) => [...c[1], ...c[2], ...c[3]])];
}

function rounded({ x, y, w, h }: Box, radius: number): Curve[] {
  const r = Math.min(radius, w / 2, h / 2);
  const k = r * 0.44772; // the control points of a quarter circle
  const X = x + w;
  const Y = y + h;
  return [
    side([x + r, y], [X - r, y]),
    [[X - r, y], [X - k, y], [X, y + k], [X, y + r]],
    side([X, y + r], [X, Y - r]),
    [[X, Y - r], [X, Y - k], [X - k, Y], [X - r, Y]],
    side([X - r, Y], [x + r, Y]),
    [[x + r, Y], [x + k, Y], [x, Y - k], [x, Y - r]],
    side([x, Y - r], [x, y + r]),
    [[x, y + r], [x, y + k], [x + k, y], [x + r, y]],
  ];
}
const circle = (x: number, y: number, r: number) => rounded({ x: x - r, y: y - r, w: r * 2, h: r * 2 }, r);
const back = (curves: Curve[]): Curve[] => [...curves].reverse().map(([a, b, c, d]) => [d, c, b, a]);

/** Solids beyond those given lie on the last one; holes not given are closed. */
function whole(solids: Curve[][], holes: Curve[][] = []): number[] {
  const parts = solids.map(even);
  while (parts.length < SOLIDS) parts.push(parts[parts.length - 1]);
  const xs = parts.flatMap((p) => p.filter((_, i) => i % 2 === 0));
  const ys = parts.flatMap((p) => p.filter((_, i) => i % 2 === 1));
  const mid = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
  const shut = Array.from({ length: 2 + SIDES * 6 }, (_, i) => mid[i % 2]);
  return [...parts, ...[0, 1].map((i) => (holes[i] ? even(back(holes[i])) : shut))].flat();
}
const disc = (x: number, y: number, r: number) => whole([circle(x, y, r)]);

function write(v: number[]): string {
  const size = 2 + SIDES * 6;
  let d = '';
  for (let p = 0; p < v.length; p += size) {
    d += `M${v[p].toFixed(2)} ${v[p + 1].toFixed(2)}C`;
    for (let i = p + 2; i < p + size; i++) d += v[i].toFixed(2) + ' ';
    d += 'Z';
  }
  return d;
}

// Outfit ExtraBold's own «+» and «%», in thousandths of the type size, from the baseline
const PLUS: Point[] = [[214, -586], [358, -586], [358, -406], [524, -406], [524, -265], [358, -265], [358, -85], [214, -85], [214, -265], [47, -265], [47, -406], [214, -406]];
const SLASH: Point[] = [[477, -709], [631, -709], [221, 0], [67, 0]];
const RINGS: Point[] = [[181, -569], [517, -140]];
// the star of the review cards (Voices.tsx), 24 × 24
const STAR: Point[] = [[12, 2.6], [14.8, 8.6], [21.3, 9.3], [16.4, 13.7], [17.8, 20.1], [12, 16.8], [6.2, 20.1], [7.6, 13.7], [2.7, 9.3], [9.2, 8.6]];

const BIG = 1.25; // a little larger than the black ones it stands in for

// the blots, in shares of the photograph they peek out from behind
const BLOTS: Record<'about' | 'call', Point[]> = {
  about: [[0.16, -0.03], [0.72, -0.085], [1.07, 0.1], [1.02, 0.6], [0.82, 1.04], [0.3, 1.075], [-0.075, 0.88], [-0.035, 0.34]],
  call: [[0.3, -0.05], [0.8, -0.03], [1.055, 0.24], [1.03, 0.78], [0.7, 1.1], [0.2, 1.07], [-0.11, 0.72], [-0.07, 0.2]],
};
function blot({ x, y, w, h }: Box, shares: Point[]): Curve[] {
  const p = shares.map(([u, v]): Point => [x + u * w, y + v * h]);
  const at = (i: number) => p[(i + p.length) % p.length];
  return p.map((a, i) => {
    const [before, b, after] = [at(i - 1), at(i + 1), at(i + 2)];
    return [a, [a[0] + (b[0] - before[0]) / 6, a[1] + (b[1] - before[1]) / 6], [b[0] - (after[0] - a[0]) / 6, b[1] - (after[1] - a[1]) / 6], b];
  });
}

/** Where a section's content has to be on the screen for its state to begin: the element, and the share of the height. */
const LEADS: Record<Exclude<At, 'hero'>, [string, number, number?]> = {
  // the facts and the works stand close: these two lines give the dot time to rest at «60+»
  facts: ['.k-row', 0.75],
  work: ['.h-head', 0.55],
  percent: ['.d-percent', 0.6],
  about: ['.a-grid', 0.6],
  // beside the first photograph on a wide screen, below it on a narrow one
  call: ['.a-small', 0.4, 0.6],
  reviews: ['.v-track', 0.6],
  ask: ['.z-title', 0.6],
  end: ['.e-sec svg', 0.6],
};

export function LiveDot() {
  const flip = useRef<SVGPathElement>(null);
  const dot = useRef<SVGPathElement>(null);

  useEffect(() => {
    const shape = dot.current;
    const page = shape?.closest<HTMLElement>('.aly26');
    if (!page || !shape || !flip.current) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const both = [flip.current, shape];

    let states: State[] = [];
    let now = -1;
    let move: gsap.core.Timeline | null = null;
    let points: number[] = [];
    const draw = (v: number[]) => {
      points = v;
      const d = write(v);
      both.forEach((el) => el.setAttribute('d', d));
    };

    const box = (el: Element): Box => {
      const o = page.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
    };

    const row = page.querySelector<HTMLElement>('.v-track');
    /** The review whose stars the shape is. */
    let held: Element | null = null;
    const hold = () => {
      if (!row) return;
      const left = row.getBoundingClientRect().left + parseFloat(getComputedStyle(row).paddingLeft);
      const off = (el: Element) => Math.abs(el.getBoundingClientRect().left - left);
      const cards = [...row.querySelectorAll('figure')];
      const front = cards.reduce<Element | null>((a, b) => (a && off(a) <= off(b) ? a : b), null);
      if (front === held) return;
      held?.removeAttribute('data-front');
      front?.setAttribute('data-front', '');
      held = front;
    };
    const stars = (): Box[] => {
      const on = held ? [...held.querySelectorAll('.v-stars svg.on')].map(box) : [];
      if (on.length) return on;
      const c = box(held ?? row ?? page); // a review without a rating: one star in the corner
      return [{ x: c.x + 24, y: c.y + 24, w: 26, h: 26 }];
    };

    const outline = ({ at, seat }: State): number[] => {
      if (at === 'reviews') return whole(stars().map((s) => polygon(STAR.map(([x, y]): Point => [s.x + s.w * (0.5 + ((x - 12) / 24) * BIG), s.y + s.h * (0.5 + ((y - 12) / 24) * BIG)]))));
      const b = box(seat);
      if (at === 'facts' || at === 'percent') {
        const size = parseFloat(getComputedStyle(seat).fontSize) / 1000;
        const base = b.y + b.h / 1.26; // Outfit: 1 above the baseline, .26 below
        const glyph = ([x, y]: Point): Point => [b.x + x * size, base + y * size];
        if (at === 'facts') return whole([polygon(PLUS.map(glyph))]);
        const ring = (c: Point, r: number) => circle(...glyph(c), r * size);
        return whole([...RINGS.map((c) => ring(c, 151)), polygon(SLASH.map(glyph))], RINGS.map((c) => ring(c, 36.5)));
      }
      if (at === 'work') return whole([rounded(b, b.h / 2)]);
      if (at === 'about' || at === 'call') return whole([blot(b, BLOTS[at])]);
      return disc(b.x + b.w / 2, b.y + b.h / 2, b.w / 2);
    };

    const measure = () => {
      const found = [...page.querySelectorAll('[data-stop], .e-sec .logo-dot')].filter((el) => el.getBoundingClientRect().width > 0);
      const max = ScrollTrigger.maxScroll(window);
      const narrow = window.innerWidth <= 900;
      states = found.map((seat) => {
        const at = (seat.getAttribute('data-stop') ?? 'end') as At;
        if (at === 'hero') return { at, seat, from: -1 };
        const [lead, wide, slim = wide] = LEADS[at];
        const top = page.querySelector(lead)?.getBoundingClientRect().top ?? 0;
        return { at, seat, from: Math.min(max - 1, top + window.scrollY - window.innerHeight * (narrow ? slim : wide)) };
      });
    };
    const current = () => {
      let i = 0;
      states.forEach((s, j) => {
        if (window.scrollY >= s.from) i = j;
      });
      return i;
    };

    /** What the state looks like at rest. */
    const rest = (i: number) => {
      const { at } = states[i];
      hold();
      draw(outline(states[i]));
      // the stars lie on the card; everything else goes under the words
      page.toggleAttribute('data-over', at === 'reviews');
      page.dataset.to = at;
      page.dataset.at = at;
    };

    const go = (to: number) => {
      const from = now;
      now = to;
      const state = states[to];
      move?.kill();
      // until it arrives no state is on: the word fades, the arrow gives the disc back
      page.dataset.at = 'moving';
      page.dataset.to = state.at;
      page.toggleAttribute('data-sailing', to > 0);
      if (to > 0) wake();

      const t = gsap.timeline({ onComplete: () => rest(to) });
      move = t;
      const morph = (target: number[], duration: number, ease = EASE, at?: number | string) => {
        let start: number[] = [];
        const k = { v: 0 };
        t.to(k, { v: 1, duration, ease, onStart: () => void (start = points), onUpdate: () => start.length && draw(target.map((v, i) => start[i] + (v - start[i]) * k.v)) }, at);
      };

      // left far behind off the screen, it comes in from the edge, not from its old place
      const old = shape.getBBox();
      const high = window.scrollY - 40;
      const low = window.scrollY + window.innerHeight + 40;
      const shift = old.y + old.height < high ? high - old.y - old.height : old.y > low ? low - old.y : 0;
      const over = page.hasAttribute('data-over');
      if (state.at !== 'reviews' && over) {
        if (shift) page.removeAttribute('data-over');
        else {
          // the stars gather into the first one, and the dot leaves from behind the card
          const s = stars()[0];
          const [x, y] = [s.x + s.w / 2, s.y + s.h / 2];
          morph(disc(x, y, 0.5), 0.24, 'power2.in');
          t.call(() => {
            page.removeAttribute('data-over');
            draw(disc(x, y, s.w / 2));
          });
        }
      }
      if (shift) draw(points.map((v, i) => (i % 2 ? v + shift : v)));

      if (state.at === 'reviews') {
        hold();
        if (!over) {
          // under the words and behind the card, then out on it as stars
          const s = stars()[0];
          const [x, y] = [s.x + s.w / 2, s.y + s.h / 2];
          morph(disc(x, y, s.w / 2), 0.45);
          t.call(() => {
            page.setAttribute('data-over', '');
            draw(disc(x, y, 0.5));
          });
        }
        morph(outline(state), 0.42, 'power3.out');
        return;
      }
      const target = outline(state);
      const b = box(state.seat);
      if (state.at === 'work') {
        // a dot at the plaque's left end, then it stretches into the plaque
        morph(disc(b.x + b.h / 2, b.y + b.h / 2, b.h / 2), from > to ? 0.35 : 0.42);
        morph(target, 0.42);
      } else if (state.at === 'end') {
        // above the logo, a drop, one small bounce
        const r = b.w / 2;
        const x = b.x + r;
        const y = b.y + r;
        const above = Math.max(window.scrollY + 110, y - 300);
        morph(disc(x, above, r), 0.45);
        morph(target, 0.24, 'power2.in');
        morph(disc(x, y - 16, r), 0.11, 'power2.out');
        morph(target, 0.11, 'power2.in');
      } else {
        morph(target, 0.8);
      }
    };

    const sync = () => {
      const next = current();
      if (next !== now) go(next);
    };

    // the hero's own disc (CSS) grows first; this one takes over from it unseen
    const wake = () => page.setAttribute('data-dot', 'live');
    let gone = false;
    const grown = page.querySelector('.p-disc')?.getAnimations?.() ?? [];
    Promise.allSettled(grown.map((a) => a.finished)).then(() => {
      if (!gone) wake();
    });

    measure();
    now = current();
    if (now > 0) wake();
    page.toggleAttribute('data-sailing', now > 0);
    rest(now);

    let triggers: ScrollTrigger[] = [];
    const arm = () => {
      triggers.forEach((s) => s.kill());
      triggers = states.slice(1).map((s) => ScrollTrigger.create({ start: s.from, end: 'max', onEnter: sync, onLeaveBack: sync }));
    };
    arm();

    // an opened answer, a loaded font, a turned phone: the seats have moved
    let wait: ReturnType<typeof setTimeout>;
    const watch = new ResizeObserver(() => {
      clearTimeout(wait);
      wait = setTimeout(() => {
        measure();
        arm();
        const next = current();
        // still on the way: start again toward the new place; at rest: just stand there
        if (move?.isActive() || next !== now) go(next);
        else rest(now);
      }, 120);
    });
    watch.observe(page);

    // the reviews are swiped: the stars ride along with their card, then cross to the new one in front
    let still: ReturnType<typeof setTimeout>;
    const swipe = () => {
      if (states[now]?.at !== 'reviews') return;
      if (page.hasAttribute('data-over')) {
        move?.kill();
        draw(outline(states[now]));
      }
      clearTimeout(still);
      still = setTimeout(() => {
        if (states[now]?.at === 'reviews') go(now);
      }, 140);
    };
    row?.addEventListener('scroll', swipe, { passive: true });

    return () => {
      gone = true;
      clearTimeout(wait);
      clearTimeout(still);
      watch.disconnect();
      row?.removeEventListener('scroll', swipe);
      triggers.forEach((s) => s.kill());
      move?.kill();
      held?.removeAttribute('data-front');
      ['data-dot', 'data-sailing', 'data-over', 'data-to', 'data-at'].forEach((a) => page.removeAttribute(a));
    };
  }, []);

  return (
    <>
      <svg className="d-flip" aria-hidden>
        <path ref={flip} />
      </svg>
      <svg className="d-dot" aria-hidden>
        <path ref={dot} />
      </svg>
    </>
  );
}

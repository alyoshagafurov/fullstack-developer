'use client';
import { useEffect, useRef, useState } from 'react';

/*
 * A row that scrolls sideways on its own, inside a page that scrolls down.
 *
 * The page never stops on it: scrolling down goes straight past. To look
 * through it you swipe, drag it with the mouse, scroll sideways on a trackpad
 * or press the arrows. `at` is the card at the left edge, `progress` how far
 * along the row is, 0 to 1.
 */
export function useRow(count: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const max = el.scrollWidth - el.clientWidth;
      const p = max > 0 ? el.scrollLeft / max : 0;
      setProgress(p);
      // the card whose left edge is nearest the row's left padding
      const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
      const left = el.getBoundingClientRect().left + pad;
      let best = 0,
        gap = Infinity;
      [...el.children].forEach((c, i) => {
        const d = Math.abs(c.getBoundingClientRect().left - left);
        if (d < gap) {
          gap = d;
          best = i;
        }
      });
      // at the very end the last card may never reach the left edge
      setAt(p > 0.995 ? count - 1 : best);
    };
    read();
    el.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);

    // drag with the mouse; touch already scrolls natively
    let down: { x: number; left: number } | null = null;
    let moved = false;
    const press = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = { x: e.clientX, left: el.scrollLeft };
      moved = false;
    };
    const drag = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - down.x;
      if (!moved && Math.abs(dx) > 6) {
        moved = true;
        el.classList.add('dragging');
      }
      if (moved) el.scrollLeft = down.left - dx;
    };
    const release = () => {
      if (!down) return;
      down = null;
      if (!moved) return;
      // let the snap settle on the nearest card
      const before = el.scrollLeft;
      el.classList.remove('dragging');
      el.scrollLeft = before;
    };
    // a drag must not count as a click on the card under the mouse
    const click = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    const noGhost = (e: DragEvent) => e.preventDefault();
    el.addEventListener('pointerdown', press);
    window.addEventListener('pointermove', drag);
    window.addEventListener('pointerup', release);
    el.addEventListener('click', click, true);
    el.addEventListener('dragstart', noGhost);
    return () => {
      el.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
      el.removeEventListener('pointerdown', press);
      window.removeEventListener('pointermove', drag);
      window.removeEventListener('pointerup', release);
      el.removeEventListener('click', click, true);
      el.removeEventListener('dragstart', noGhost);
    };
  }, [count]);

  function go(i: number) {
    const el = ref.current;
    const next = Math.min(count - 1, Math.max(0, i));
    const card = el?.children[next] as HTMLElement | undefined;
    if (!el || !card) return;
    const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    el.scrollBy({ left: card.getBoundingClientRect().left - el.getBoundingClientRect().left - pad, behavior: 'smooth' });
    setAt(next);
  }

  return { ref, at, progress, go };
}

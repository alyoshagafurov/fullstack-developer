import 'server-only';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Work } from '@/components/home/parts';
import type { getPublishedCases } from '@/lib/cases';

type Case = Awaited<ReturnType<typeof getPublishedCases>>[number];

/*
 * The projects on the home page, in this order: real clients first, the
 * concept last. `id` names the files: the first screens in public/cases/top/
 * and, once the owner adds them, the covers in public/covers/:
 *
 *   public/covers/<id>-desktop.webp   2880 × 1620 (16:9), wide screens
 *   public/covers/<id>-mobile.webp    1080 × 1350 (4:5), phones
 *
 * A project with covers shows them; one without gets a laptop and a phone
 * whose screens scroll through the tall pictures in public/cases/long/.
 * `top` is the colour of the site's own header, behind the phone's status bar.
 */
const WORKS = [
  { id: 'autoshine', caseSlug: 'autoshine-store', site: 'https://autoshine-production.up.railway.app', top: '#ffffff' },
  { id: 'arusdomod', caseSlug: 'arusdomod-shop', site: 'https://arusdomod.shop', top: '#0b1413' },
  { id: 'mimi', caseSlug: null, site: 'https://www.mimitj.agency', top: '#0b0711' },
  { id: 'forma', caseSlug: null, site: 'https://forma-showroom-nu.vercel.app/', top: '#b3b89d', concept: true },
] as const;

const cover = (id: string, size: 'desktop' | 'mobile') =>
  existsSync(join(process.cwd(), 'public/covers', `${id}-${size}.webp`)) ? `/covers/${id}-${size}.webp` : null;

export function homeWorks(cases: Case[]): Work[] {
  return WORKS.map((w) => {
    const published = w.caseSlug ? cases.find((c) => c.slug === w.caseSlug) : undefined;
    return {
      id: w.id,
      top: w.top,
      concept: 'concept' in w,
      year: published?.year || null,
      // a case page when there is one, otherwise the live site in a new tab
      href: published ? `/work/${published.slug}` : w.site,
      external: !published,
      cover: { desktop: cover(w.id, 'desktop'), mobile: cover(w.id, 'mobile') },
    };
  }).filter((w) => w.href);
}

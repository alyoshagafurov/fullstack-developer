import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import { Roboto_Condensed } from 'next/font/google';
import { getDictionary } from '@/lib/i18n/server';
import { getPublishedCases, getTestimonials } from '@/lib/cases';
import { pageMetadata } from '@/lib/seo/metadata';
import { Studio, type Work } from '@/components/home/Studio';
import { tajik } from '@/lib/content/brief-tg';
import './studio.css';

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getDictionary();
  return pageMetadata({
    lang,
    t,
    path: '/',
    title: t.meta.siteTitle,
    description: t.meta.siteDescription,
    absoluteTitle: true,
  });
}
export const revalidate = 300;

// Home page type: one condensed face with a weight axis from hairline to
// black, so the headline can swell and thin as the cursor moves. It carries
// every Tajik letter (Ғ Қ Ҳ Ӣ Ӯ Ҷ); Sofia Sans and Alumni Sans lack Ғ Қ Ҳ.
const display = Roboto_Condensed({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  variable: '--font-hero',
  display: 'swap',
});

/*
 * The projects on the home page, in this order: real clients first, the
 * concept last. `id` names the files: the screenshots in public/cases/top/
 * and, once the owner adds them, the covers in public/covers/:
 *
 *   public/covers/<id>-desktop.webp   2880 × 1620 (16:9), wide screens
 *   public/covers/<id>-mobile.webp    1080 × 1350 (4:5), phones
 *
 * A project with covers shows them; one without gets a laptop and a phone
 * with its screenshots on its own calm colour.
 */
const WORKS = [
  { id: 'autoshine', caseSlug: 'autoshine-store', site: 'https://autoshine-production.up.railway.app', color: '#c9d3df' },
  { id: 'arusdomod', caseSlug: 'arusdomod-shop', site: 'https://arusdomod.shop', color: '#a9c4b8' },
  { id: 'mimi', caseSlug: null, site: 'https://www.mimitj.agency', color: '#cbc4e4' },
  { id: 'forma', caseSlug: null, site: 'https://forma-showroom-nu.vercel.app/', color: '#bcc1a6', concept: true },
] as const;

const cover = (id: string, size: 'desktop' | 'mobile') =>
  existsSync(join(process.cwd(), 'public/covers', `${id}-${size}.webp`)) ? `/covers/${id}-${size}.webp` : null;

export default async function HomePage() {
  const [{ lang, t }, cases, reviews] = await Promise.all([getDictionary(), getPublishedCases(), getTestimonials()]);

  const works: Work[] = WORKS.map((w) => {
    const published = w.caseSlug ? cases.find((c) => c.slug === w.caseSlug) : undefined;
    return {
      id: w.id,
      color: w.color,
      concept: 'concept' in w,
      year: published?.year || null,
      // a case page when there is one, otherwise the live site in a new tab
      href: published ? `/work/${published.slug}` : w.site,
      external: !published,
      cover: { desktop: cover(w.id, 'desktop'), mobile: cover(w.id, 'mobile') },
    };
  }).filter((w) => w.href);

  return (
    <Studio
      locale={lang}
      fonts={display.variable}
      works={works}
      reviews={reviews.slice(0, 12).map(({ name, company, text, rating, gender }) => ({
        name,
        // the domain is misspelt in the admin; fix it there too and this line can go
        company: company?.replace('rentacatop.tj', 'rentacartop.tj') ?? null,
        text,
        rating,
        gender,
      }))}
      // the booking form at the bottom; Tajik is chosen in the browser, so both come along
      brief={{ main: t.brief, tg: lang === 'ru' ? tajik(t.brief) : t.brief }}
    />
  );
}

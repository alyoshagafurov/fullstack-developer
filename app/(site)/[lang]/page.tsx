import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import { getDictionary } from '@/lib/i18n/server';
import { getPublishedCases, getTestimonials } from '@/lib/cases';
import { pageMetadata } from '@/lib/seo/metadata';
import { Studio, type Work } from '@/components/home/Studio';
import { tajik } from '@/lib/content/brief-tg';
import { priceFormatter } from '@/lib/price-display';
import { lowerFirst } from '@/lib/seo/price';
import { cachedPriceList } from '@/lib/seo/services';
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

export default async function HomePage() {
  const [{ lang, t }, cases, reviews] = await Promise.all([getDictionary(), getPublishedCases(), getTestimonials()]);

  const [services, formatPrice] = await Promise.all([cachedPriceList(lang), priceFormatter(lang)]);
  const crmPrice = formatPrice(services.find(({ slug }) => slug === 'crm')?.price);

  const works: Work[] = WORKS.map((w) => {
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

  return (
    <Studio
      locale={lang}
      crmPrice={crmPrice ? lowerFirst(crmPrice.trim()) : null}
      works={works}
      reviews={reviews.map(({ name, company, text, rating }) => ({
        name,
        // the domain is misspelt in the admin; fix it there too and this line can go
        company: company?.replace('rentacatop.tj', 'rentacartop.tj') ?? null,
        text,
        rating,
      }))}
      // the booking form at the bottom; Tajik is chosen in the browser, so both come along
      brief={{ main: t.brief, tg: lang === 'ru' ? tajik(t.brief) : t.brief }}
    />
  );
}

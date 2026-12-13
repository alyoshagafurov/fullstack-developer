import type { Metadata } from 'next';
import { getDictionary } from '@/lib/i18n/server';

import { getPublishedCases, getTestimonials } from '@/lib/cases';
import { pageMetadata } from '@/lib/seo/metadata';
import { HERO_VIDEO, SHOW_PLACEHOLDERS, VOICE_REVIEWS } from '@/lib/content/placeholders';
import { Studio } from '@/components/home/Studio';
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

export default async function HomePage() {
  const [{ lang, t }, works, reviews] = await Promise.all([
    getDictionary(),
    getPublishedCases(),
    getTestimonials(),
  ]);
  return (
    <Studio
      locale={lang}
      briefCopy={t.brief}
      voices={VOICE_REVIEWS}
      heroVideo={HERO_VIDEO}
      showTodo={SHOW_PLACEHOLDERS}
      cases={works.map(({ slug, title, liveUrl }) => ({ slug, title, liveUrl }))}
      reviews={reviews
        .filter((r) => r.text.length < 320)
        .slice(0, 5)
        .map(({ name, company, text }) => ({
          name,
          // the domain is misspelt in the admin; fix it there too and this line can go
          company: company?.replace('rentacatop.tj', 'rentacartop.tj') ?? null,
          text,
        }))}
    />
  );
}

import type { Metadata } from 'next';
import { getDictionary } from '@/lib/i18n/server';
import { getPublishedCases, getTestimonials } from '@/lib/cases';
import { pageMetadata } from '@/lib/seo/metadata';
import { homeWorks } from '@/lib/home-works';
import { Studio } from '@/components/home/Studio';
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


export default async function HomePage() {
  const [{ lang, t }, cases, reviews] = await Promise.all([getDictionary(), getPublishedCases(), getTestimonials()]);

  const [services, formatPrice] = await Promise.all([cachedPriceList(lang), priceFormatter(lang)]);
  const crmPrice = formatPrice(services.find(({ slug }) => slug === 'crm')?.price);

  const works = homeWorks(cases);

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

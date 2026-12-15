import type { Metadata } from 'next';
import Link from 'next/link';
import { HallHead } from '@/components/museum/HallHead';
import { Closing } from '@/components/site/Closing';
import { ServiceGrid } from '@/components/services/ServiceGrid';
import { ArrowIcon } from '@/components/museum/Icons';
import { SERVICE_HALLS, SERVICE_TYPE, startHref } from '@/components/museum/links';
import { priceFormatter } from '@/lib/price-display';
import { fill, localePath } from '@/lib/i18n';
import { getDictionary } from '@/lib/i18n/server';
import { localizeService } from '@/lib/i18n/services';
import { JsonLd } from '@/lib/seo/JsonLd';
import { absoluteUrl, pageMetadata } from '@/lib/seo/metadata';
import { breadcrumbs, graph, itemList } from '@/lib/seo/schema';
import { cachedPriceList, startingPrice } from '@/lib/seo/services';

/*
 * The services as four halls rather than fourteen rows. Each hall is one word
 * the size of the room, with the lead service's promise and price in the
 * corner and the neighbouring services as a quiet line of links underneath.
 */
export const revalidate = 300;

/* The four directions, each with one line of what it does for the client. */
const CARDS: Record<string, { ru: { title: string; line: string }; en: { title: string; line: string } }> = {
  sites: {
    ru: { title: 'Сайт', line: 'Чтобы вас находили и вам доверяли.' },
    en: { title: 'Website', line: 'So people find you and trust you.' },
  },
  ecommerce: {
    ru: { title: 'Интернет-магазин', line: 'Чтобы покупали без переписки.' },
    en: { title: 'Online store', line: 'So people buy without endless messages.' },
  },
  'telegram-bots': {
    ru: { title: 'Telegram-бот и Mini App', line: 'Чтобы отвечал вместо вас 24/7.' },
    en: { title: 'Telegram bot and Mini App', line: 'So it answers for you 24/7.' },
  },
  'web-apps': {
    ru: { title: 'Приложения и CRM', line: 'Чтобы видеть заказы, деньги и сотрудников в одном месте.' },
    en: { title: 'Apps and CRM', line: 'To see orders, money and staff in one place.' },
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getDictionary();
  const [list, shown] = await Promise.all([cachedPriceList(lang), priceFormatter(lang)]);
  // in the currency the page shows its prices in: somoni in Russian, dollars in English
  const lowest = startingPrice(lang, t, list);
  const from = lowest ? (shown(lowest) ?? lowest) : null;
  return pageMetadata({
    lang,
    t,
    path: '/services',
    title: t.services.metaTitle,
    // «— от 1 500 сомони» only when the list has a figure to say it with
    description: from ? fill(t.services.metaDescription, { from }) : t.services.metaDescription.replace(/ — \{from\}/, ''),
  });
}

export default async function ServicesPage() {
  const { lang, t } = await getDictionary();
  const [list, price] = await Promise.all([cachedPriceList(lang), priceFormatter(lang)]);
  const bySlug = new Map(list.map((row) => [row.slug, row]));
  const words = new Map(t.home.directions.map((d) => [d.key, d]));

  return (
    <>
      <JsonLd
        data={graph(
          itemList(
            absoluteUrl(lang, '/services'),
            t.services.metaTitle,
            list.map((row) => ({ name: localizeService(row, t).title, url: absoluteUrl(lang, `/services/${row.slug}`) })),
          ),
          breadcrumbs(lang, t, [{ name: t.nav.services, path: '/services' }]),
        )}
      />
      <HallHead title={t.services.title} script={t.home.directionsTitle} note={t.about.difference} />
      <ServiceGrid
        lang={lang}
        cards={[
          { slug: 'sites', image: '/cases/top/mimi-desktop.webp', ...CARDS.sites },
          { slug: 'telegram-bots', image: undefined, ...CARDS['telegram-bots'] },
          { slug: 'web-apps', image: undefined, ...CARDS['web-apps'] },
          { slug: 'ecommerce', image: '/cases/top/autoshine-desktop.webp', ...CARDS.ecommerce },
        ].map(({ slug, image, ru, en }) => {
          const row = bySlug.get(slug);
          const shown = row ? price(row.price) : null;
          return { slug, image, ...(lang === 'ru' ? ru : en), price: shown };
        })}
      />

      {SERVICE_HALLS.map((hall, index) => {
        const lead = bySlug.get(hall.lead);
        const word = words.get(hall.key);
        if (!lead || !word) return null;
        const neighbours = hall.rest.map((slug) => bySlug.get(slug)).filter((row) => row !== undefined);

        return (
          <section
            key={hall.key}
            className={`py-24 md:py-36 ${index % 2 === 0 ? 'bg-wall-2' : ''}`}
            aria-labelledby={`hall-${hall.key}`}
          >
            <div className="hall grid gap-12 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <h2 id={`hall-${hall.key}`} data-rise className="hall-title">
                  <span className="line-mask">
                    <span>{word.word}</span>
                  </span>
                </h2>
                <p className="lead-line mt-2 ml-1 text-bone-2">{word.script}</p>
              </div>

              <div className="lg:col-span-4 lg:text-right">
                <p className="wall-note lg:ml-auto">{localizeService(lead, t).tagline}</p>
                <p className="mt-5 text-base font-medium text-(--price)">
                  {[price(lead.price), lead.term].filter(Boolean).join(' · ')}
                </p>
                <div className="mt-8 flex flex-wrap gap-3 lg:justify-end">
                  <Link href={localePath(lang, `/services/${lead.slug}`)} className="btn-line">
                    {t.common.learnMore}
                  </Link>
                  <Link href={startHref(lang, SERVICE_TYPE[lead.slug])} className="btn-bone group">
                    {t.common.getQuote}
                    <ArrowIcon className="transition-transform duration-500 group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>

            {neighbours.length > 0 && (
              <p className="hall mt-16 flex flex-wrap gap-x-6 gap-y-3 md:mt-20">
                {neighbours.map((row) => (
                  <Link key={row.slug} href={localePath(lang, `/services/${row.slug}`)} className="link-quiet text-sm">
                    {row.title}
                  </Link>
                ))}
              </p>
            )}
          </section>
        );
      })}

      <Closing lang={lang} t={t} />
    </>
  );
}

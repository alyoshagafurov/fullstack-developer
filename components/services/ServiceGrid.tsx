import Link from 'next/link';
import { localePath, type Locale } from '@/lib/i18n';

/*
 * The four directions at a glance, with the price each starts from. Moved here
 * from the home page, which now only shows the work.
 */
export type ServiceCard = { slug: string; title: string; line: string; price: string | null; image?: string };

export function ServiceGrid({ lang, cards }: { lang: Locale; cards: ServiceCard[] }) {
  return (
    <section className="hall pb-16 md:pb-24">
      <div className="grid gap-4 md:grid-cols-3 [grid-auto-flow:dense]">
        {cards.map((card) => (
          <Link
            key={card.slug}
            href={localePath(lang, `/services/${card.slug}`)}
            className={`group flex flex-col rounded-3xl border border-wall-3 p-6 transition-colors hover:border-bone md:p-8 ${card.image ? 'md:col-span-2' : ''}`}
          >
            {card.image && (
              <img
                src={card.image}
                alt=""
                width={1200}
                height={750}
                loading="lazy"
                className="mb-6 h-40 w-full rounded-xl object-cover object-top md:h-48"
              />
            )}
            <h2 className="text-2xl font-semibold tracking-tight text-bone">{card.title}</h2>
            <p className="mt-2 mb-5 text-bone-2">{card.line}</p>
            {card.price && <p className="mt-auto font-medium figures">{card.price}</p>}
          </Link>
        ))}
      </div>
    </section>
  );
}

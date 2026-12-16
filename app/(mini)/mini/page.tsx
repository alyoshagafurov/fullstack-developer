import { Welcome } from '@/components/mini/Welcome';
import { getPublishedCases } from '@/lib/cases';
import { homeWorks } from '@/lib/home-works';
import { getPriceList } from '@/lib/prices';
import '../../(site)/[lang]/studio.css';

/*
 * What the blue button in a visitor's chat opens: the home page's own pieces,
 * so it wears the home page's stylesheet.
 *
 * Server-rendered for public things only — the published works and the lowest
 * price on the owner's own list. This is the one page in the group allowed to
 * read on the server; /mini/admin is built on the opposite rule, because its
 * data is the owner's clients.
 */

export const revalidate = 300;

/** «От 700 сомони» — the cheapest entry, as written, so the wording stays his. */
async function lowestPrice(): Promise<string | null> {
  try {
    const priced = (await getPriceList('ru'))
      .map((s) => ({ text: s.price, amount: Number((s.price ?? '').replace(/\D/g, '')) }))
      .filter((p): p is { text: string; amount: number } => Boolean(p.text) && p.amount > 0);
    if (priced.length === 0) return null;
    return priced.reduce((low, p) => (p.amount < low.amount ? p : low)).text;
  } catch {
    // No database: the page goes out without a figure rather than not at all.
    return null;
  }
}

export default async function MiniWelcomePage() {
  const [from, cases] = await Promise.all([lowestPrice(), getPublishedCases().catch(() => [])]);
  return <Welcome works={homeWorks(cases)} from={from} />;
}

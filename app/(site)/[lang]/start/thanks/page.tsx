import type { Metadata } from 'next';
import Link from 'next/link';
import { Roboto_Condensed } from 'next/font/google';
import { localePath } from '@/lib/i18n';
import { getDictionary } from '@/lib/i18n/server';
import { site } from '@/lib/content/site';

/*
 * After the request, in the home page's two colours: one large word on
 * garnet, when to expect an answer, and the way on. No number and no code:
 * if the client wants to know how things stand, they simply write.
 */

// the home page's condensed face, so the word reads like its headlines
const display = Roboto_Condensed({ subsets: ['latin', 'cyrillic', 'cyrillic-ext'], display: 'swap' });

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return {
    title: t.thanks.metaTitle,
    robots: { index: false, follow: false },
    // the layout's canonical is the home page; a noindex page should not claim to be it
    alternates: null,
  };
}

function Arrow({ external }: { external?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      {external ? <path d="M7 17 17 7M8 7h9v9" /> : <path d="M5 12h14M13 6l6 6-6 6" />}
    </svg>
  );
}

export default async function ThanksPage() {
  const { lang, t } = await getDictionary();
  const done = t.brief.done;
  const links = [
    ['Telegram', `https://t.me/${site.contact.telegram}`],
    ['WhatsApp', `https://wa.me/${site.contact.whatsapp}`],
  ] as const;

  return (
    <section data-tone="garnet" className="relative isolate min-h-[100svh] overflow-hidden bg-[#51000e] text-[#bde0ff]">
      <div className="hall flex min-h-[100svh] flex-col justify-end pt-32 pb-14 md:pb-20">
        <span
          aria-hidden
          className="mb-8 grid size-16 place-items-center rounded-full bg-[#bde0ff] text-[#51000e] motion-safe:animate-[pop_0.7s_cubic-bezier(0.22,1,0.36,1)_both] md:size-20"
        >
          <svg viewBox="0 0 24 24" className="size-8 md:size-10" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5 10 17l9-10" />
          </svg>
        </span>

        <h1
          className={`${display.className} text-[clamp(5rem,21vw,20rem)] leading-[0.8] font-black uppercase tracking-[-0.02em]`}
        >
          {done.ready}
        </h1>
        <p className="mt-6 max-w-[28ch] text-[clamp(1.25rem,2.2vw,2rem)] leading-snug text-[#bde0ffd9]">{done.personal}</p>

        <div className="mt-12 flex flex-col gap-6 border-t border-[#bde0ff2e] pt-8 md:flex-row md:items-center md:justify-between">
          <Link
            href={`${localePath(lang, '/')}#work`}
            className="group inline-flex items-center justify-between gap-4 rounded-full bg-[#bde0ff] py-2 pr-2 pl-7 font-medium text-[#51000e] md:justify-start"
          >
            {done.work}
            <i className="grid size-12 place-items-center rounded-full bg-[#51000e] text-[#bde0ff] transition-transform duration-500 group-hover:-rotate-45">
              <Arrow />
            </i>
          </Link>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href={localePath(lang, '/prices')}
              className="inline-flex min-h-12 items-center rounded-full border border-[#bde0ff4d] px-5 text-sm transition-colors hover:bg-[#bde0ff] hover:text-[#51000e]"
            >
              {done.prices}
            </Link>
            {links.map(([name, href]) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#bde0ff4d] px-5 text-sm transition-colors hover:bg-[#bde0ff] hover:text-[#51000e]"
              >
                {name}
                <Arrow external />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

import { ArrowIcon } from '@/components/museum/Icons';
import type { Locale } from '@/lib/i18n';
import type { Dictionary } from '@/lib/i18n/en';

export function ProjectReel({ lang, copy }: { lang: Locale; copy: Dictionary['showroom']['reel'] }) {
  return (
    <section id="showreel" data-tone="dark" aria-labelledby="showreel-title" className="scroll-mt-24 bg-wall-2 py-16 text-bone md:py-24">
      <div className="hall grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <h2 id="showreel-title" className="font-display text-[clamp(2rem,5vw,4rem)] leading-[1.06] font-semibold tracking-[-0.04em] text-balance">
            {copy.title}
          </h2>
          <p className="mt-4 max-w-[30ch] leading-relaxed text-bone-2">{copy.description}</p>
          <a
            href="https://forma-showroom-nu.vercel.app/catalog/livi/"
            className="group mt-5 inline-flex min-h-12 items-center gap-2 rounded-full border border-seam-2 px-5 font-medium hover:border-bone hover:bg-bone/[0.06]"
          >
            {copy.demo}
            <ArrowIcon className="transition-transform group-hover:translate-x-0.5" />
          </a>
          <div>
            <a href="#direct-calculator" className="mt-2 inline-flex min-h-11 items-center text-sm text-bone-2 underline underline-offset-4 hover:text-bone">
              {copy.calculator}
            </a>
          </div>
        </div>
        <video
          aria-label={copy.videoLabel}
          className="aspect-video w-full rounded-2xl bg-black ring-1 ring-seam lg:col-span-8"
          width={960}
          height={540}
          poster="/showreel/poster.jpg"
          preload="none"
          playsInline
          controls
        >
          <source src="/showreel/projects.mp4" type="video/mp4" />
          <track default={lang === 'ru'} kind="captions" label="Русский" srcLang="ru" src="/showreel/ru.vtt" />
          <track default={lang === 'en'} kind="captions" label="English" srcLang="en" src="/showreel/en.vtt" />
          <a href="/showreel/projects.mp4">{copy.download}</a>
        </video>
      </div>
    </section>
  );
}

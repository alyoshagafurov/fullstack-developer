'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Arrow, Count, Cover, End, Rail, Slogan, type Work } from '@/components/home/parts';
import { LiveDot, Stop } from '@/components/home/LiveDot';
import { useHaptics, useTelegram } from '@/components/mini/telegram';
import { Logo } from '@/components/ui/Logo';
import { PROJECTS, site } from '@/lib/content/site';

/*
 * What a visitor sees when they press the blue button in the chat: the site's
 * home page, folded to what a chat has room for. The same poster, the same
 * facts, the same works and the same live dot (components/home/), so the two
 * cannot drift apart. The reviews, the questions and the photographs stay on
 * the site.
 *
 * The request button is pinned under the thumb, folds into a circle on the
 * way, and gives its place to the last screen's own button.
 */

const KINDS: Record<string, [string, string]> = {
  autoshine: ['AutoShine', 'Магазин автокосметики'],
  arusdomod: ['ArusDomod', 'Свадебные наряды'],
  mimi: ['mimi', 'Сайт маркетингового агентства'],
  forma: ['FORMA', 'Мебельный магазин'],
};

const START = '/mini/start';
const ru = (text: string) => text;

export function Welcome({ works, from }: { works: Work[]; from: string | null }) {
  const haptics = useHaptics();
  const { app, inside } = useTelegram();
  const still = !!useReducedMotion();
  const [pin, setPin] = useState<'open' | 'dot' | 'gone'>('open');
  const [dark, setDark] = useState(false);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const check = () => {
      const rect = (q: string) => document.querySelector(q)?.getBoundingClientRect();
      const height = window.innerHeight;
      const last = rect('.z-sec')?.top ?? Infinity;
      const numbers = rect('.n-sec');
      const within = (y: number) => !!numbers && numbers.top < y && numbers.bottom > y;
      setStuck(window.scrollY > 40);
      setDark(within(height - 52));
      setPin(last < height * 0.7 ? 'gone' : window.scrollY < 60 || within(height / 2) ? 'open' : 'dot');
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);

  /** Telegram's own way out to a browser or a chat when inside it; a plain link otherwise. */
  const leave = (event: React.MouseEvent) => {
    const link = (event.target as HTMLElement).closest('a');
    if (!link) return;
    haptics.tap();
    if (!inside || !app || link.pathname.startsWith('/mini')) return;
    event.preventDefault();
    if (link.host === 't.me') app.openTelegramLink(link.href);
    else app.openLink(link.href);
  };

  return (
    <div className="aly26 mini-home" data-mini="welcome" onClick={leave}>
      <header className={'s-nav' + (stuck ? ' solid' : '')}>
        <div className="s-wrap">
          <span className="s-logo">
            <Logo drop className="" />
          </span>
        </div>
      </header>

      <main>
        <section className="p-hero">
          <div className="p-stage ru">
            <Slogan lines={['сказал —', 'сделал.']} />
            <Stop at="hero" />
            <div className="s-wrap p-foot">
              <h1>
                Сайты<i>, </i>интернет-магазины<i> и </i>Telegram-боты
              </h1>
              <a className="p-cta" data-pin={pin} data-dark={dark || undefined} href={START} aria-label="Оставить заявку">
                <span>Оставить заявку</span>
                <i>
                  <Arrow />
                </i>
              </a>
            </div>
          </div>
        </section>

        <section className="s-wrap" aria-label="Коротко">
          <ul className="k-row">
            <li>
              <b>
                <Count to={parseInt(PROJECTS)} still={still} />
                <Stop at="facts" sign>
                  +
                </Stop>
              </b>
              <span>проектов</span>
            </li>
            <li>
              <b>
                <Count to={4} still={still} />
              </b>
              <span>года во фрилансе</span>
            </li>
          </ul>
        </section>

        <Rail
          count={works.length}
          t={ru}
          intro={null}
          head={
            <h2>
              Работы
              <Stop at="work">
                <span>сделано.</span>
              </Stop>
            </h2>
          }
        >
          {works.map((w) => {
            const [title, kind] = KINDS[w.id];
            return (
              <article key={w.id} className="h-card">
                <a
                  href={w.external ? (w.href ?? undefined) : `/ru${w.href}`}
                  {...(w.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                  className="c-card"
                >
                  <div className="c-text">
                    <div>
                      <h3>{title}</h3>
                      <p>
                        {kind}
                        {w.concept ? ' · концепт' : w.year && ' · ' + w.year}
                      </p>
                    </div>
                  </div>
                  <div className="c-art">
                    <Cover work={w} title={title} />
                  </div>
                </a>
              </article>
            );
          })}
        </Rail>

        <section className="n-sec" data-tone="dark" aria-label="Цифры">
          <div className="s-wrap n-grid">
            <div className="n-item">
              <b>2–3</b>
              <span>дня до бесплатного черновика</span>
            </div>
            <div className="n-item">
              <b>
                <Count to={50} still={still} />
                <Stop at="percent" sign>
                  %
                </Stop>
              </b>
              <span>предоплата — только если черновик понравился</span>
            </div>
          </div>
        </section>

        <nav className="s-wrap m-list" aria-label="Ещё">
          <a href="/ru/prices">
            Цены
            {from && <small>{from.toLowerCase()}</small>}
            <Arrow external />
          </a>
          <a href="/ru/reviews">
            Отзывы
            <Arrow external />
          </a>
          <a href="/mini/review">
            Оставить отзыв
            <Arrow />
          </a>
          <a href={`https://t.me/${site.contact.telegram}`}>
            Написать Алишеру
            <Arrow external />
          </a>
        </nav>

        <section className="z-sec" data-tone="dark" aria-labelledby="contact-title">
          <div className="s-wrap">
            <h2 id="contact-title" className="z-title">
              Есть проект?
            </h2>
            <div className="z-foot">
              <a className="z-cta" href={START}>
                <span>Оставить заявку</span>
                <i>
                  <Stop at="ask" />
                  <Arrow />
                </i>
              </a>
            </div>
          </div>
        </section>

        <End line="сайты, которые продают" />
      </main>

      <LiveDot />
    </div>
  );
}

'use client';
import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Logo } from '@/components/ui/Logo';
import { site, PROJECTS } from '@/lib/content/site';
import { localePath, type Locale } from '@/lib/i18n';

type Lang = Locale | 'tg';

export type Work = {
  id: string;
  color: string;
  concept: boolean;
  year: string | null;
  href: string | null;
  external: boolean;
  /** The owner's own covers from Figma, when they exist in public/covers/. */
  cover: { desktop: string | null; mobile: string | null };
};

const contact = site.contact;
const links = [
  ['Telegram', 'https://t.me/' + contact.telegram],
  ['WhatsApp', 'https://wa.me/' + contact.whatsapp],
  ['Instagram', 'https://instagram.com/' + contact.instagram],
] as const;

function Chevron() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/** The cover of one project: the owner's own image, or a laptop and a phone with real screens. */
function Cover({ work, title, first }: { work: Work; title: string; first: boolean }) {
  const { desktop, mobile } = work.cover;
  const loading = first ? 'eager' : 'lazy';
  if (desktop || mobile) {
    return (
      <picture>
        {mobile && <source media="(max-width: 760px)" srcSet={mobile} />}
        <img className="s-cover" src={desktop ?? mobile ?? ''} alt={title} loading={loading} />
      </picture>
    );
  }
  return (
    <div className="s-devices">
      <div className="s-laptop">
        <img src={`/cases/top/${work.id}-desktop.webp`} alt={title} width={1200} height={750} loading={loading} />
      </div>
      <div className="s-phone">
        <img src={`/cases/top/${work.id}-phone.webp`} alt="" width={420} height={880} loading={loading} />
      </div>
    </div>
  );
}

type Props = {
  locale: Locale;
  works: Work[];
  reviews: { name: string; company: string | null; text: string }[];
};
export function Studio({ locale, works, reviews }: Props) {
  const [lang, setLang] = useState<Lang>(locale);
  const t = (r: string, e: string, g: string) => (lang === 'ru' ? r : lang === 'tg' ? g : e);
  const [menu, setMenu] = useState(false),
    [languages, setLanguages] = useState(false),
    [stuck, setStuck] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    const check = () => setStuck(window.scrollY > 40);
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenu(false);
        setLanguages(false);
      }
    };
    if (new URLSearchParams(location.search).get('ui') === 'tg') setLang('tg');
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('keydown', key);
    };
  }, []);

  const start = localePath(locale, '/start') + (lang === 'tg' ? '?ui=tg' : '');
  const discuss = t('Обсудить проект', 'Discuss your project', 'Лоиҳаро муҳокима кунем');
  const nav = [
    ['#work', t('Работы', 'Work', 'Корҳо')],
    [localePath(locale, '/services'), t('Услуги', 'Services', 'Хизматҳо')],
    ['#about', t('Обо мне', 'About', 'Дар бораи ман')],
    ['#contact', t('Контакты', 'Contact', 'Тамос')],
  ];
  const kinds: Record<string, [string, string]> = {
    autoshine: ['AutoShine', t('Магазин автокосметики', 'Car care store', 'Мағозаи автокосметика')],
    arusdomod: ['ArusDomod', t('Свадебный салон', 'Bridal boutique', 'Толори арӯсӣ')],
    mimi: ['mimi', t('Маркетинговое агентство', 'Marketing agency', 'Агентии маркетинг')],
    forma: ['FORMA', t('Мебельный магазин', 'Furniture store', 'Мағозаи мебел')],
  };
  function languageUrl(l: Lang) {
    if (typeof window === 'undefined') return localePath(l === 'en' ? 'en' : 'ru');
    const url = new URL(location.href);
    url.pathname = l === 'en' ? '/' : '/ru';
    url.searchParams.set('lang', l === 'en' ? 'en' : 'ru');
    if (l === 'tg') url.searchParams.set('ui', 'tg');
    else url.searchParams.delete('ui');
    return url.href;
  }
  // soft entrance: fade and a small lift, once
  const rise = reduced
    ? {}
    : {
        initial: { opacity: 0, y: 28 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: '0px 0px -10% 0px' },
        transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <div
      className="aly26"
      lang={lang}
      id="top"
      onClick={() => {
        if (languages) setLanguages(false);
      }}
    >
      <header className={'s-nav' + (stuck || menu ? ' solid' : '')}>
        <div className="s-wrap">
          <a href="#top" className="s-logo" aria-label="aly" onClick={() => setMenu(false)}>
            <Logo priority className="invert" />
          </a>
          <nav id="s-menu" className={menu ? 'open' : ''} aria-label={t('Разделы', 'Sections', 'Бахшҳо')}>
            {nav.map(([href, title]) => (
              <a key={href} href={href} onClick={() => setMenu(false)}>
                {title}
              </a>
            ))}
          </nav>
          <div className="s-tools">
            <div className="s-langs">
              <button
                aria-expanded={languages}
                aria-label={t('Язык', 'Language', 'Забон')}
                onClick={(e) => {
                  e.stopPropagation();
                  setLanguages(!languages);
                }}
              >
                {lang === 'tg' ? 'TJ' : lang.toUpperCase()}
                <Chevron />
              </button>
              {languages && (
                <div>
                  {(['ru', 'tg', 'en'] as const).map((l, i) => (
                    <a key={l} href={languageUrl(l)} aria-current={l === lang ? 'true' : undefined}>
                      {['Русский', 'Тоҷикӣ', 'English'][i]}
                    </a>
                  ))}
                </div>
              )}
            </div>
            <a className="s-btn" href={start}>
              {discuss}
            </a>
            <button
              className="s-burger"
              aria-label={t('Меню', 'Menu', 'Меню')}
              aria-expanded={menu}
              aria-controls="s-menu"
              onClick={() => setMenu(!menu)}
            >
              <span data-open={menu} />
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="s-wrap s-intro">
          <h1>{t('Алишер Гафуров', 'Alisher Gafurov', 'Алишер Ғафуров')}</h1>
          <p>
            {t(
              'Сайты, магазины и Telegram-боты. Душанбе.',
              'Websites, online stores and Telegram bots. Dushanbe.',
              'Сомонаҳо, мағозаҳо ва ботҳои Telegram. Душанбе.',
            )}
          </p>
          <a href="#about" className="s-status">
            <span className="a-avatar">
              <img alt="" src="/me/blue-street.webp" width={36} height={36} />
            </span>
            {t('Открыт для проектов', 'Available for projects', 'Лоиҳа қабул мекунам')}
          </a>
        </section>

        <section id="work" className="s-wrap s-works" aria-label={t('Работы', 'Work', 'Корҳо')}>
          {works.map((w, i) => {
            const [title, kind] = kinds[w.id];
            const href = w.href && !w.external ? localePath(locale, w.href) : (w.href ?? undefined);
            return (
              <motion.article key={w.id} {...(i === 0 ? {} : rise)}>
                <a href={href} {...(w.external ? { target: '_blank', rel: 'noreferrer' } : {})} className="s-work">
                  <div className="s-frame" style={{ backgroundColor: w.color }}>
                    <Cover work={w} title={title} first={i === 0} />
                  </div>
                  <p className="s-caption">
                    <span>{title}</span> · {kind}
                    {w.concept ? (
                      <>
                        {' · '}
                        <em>{t('концепт', 'concept', 'консепт')}</em>
                      </>
                    ) : (
                      w.year && ` · ${w.year}`
                    )}
                    {w.external && <span aria-hidden> ↗</span>}
                  </p>
                </a>
              </motion.article>
            );
          })}
        </section>

        <motion.section id="about" className="s-wrap s-about" {...rise}>
          <img
            src="/me/blue-street.webp"
            alt={t('Алишер Гафуров', 'Alisher Gafurov', 'Алишер Ғафуров')}
            width={1400}
            height={2489}
            loading="lazy"
          />
          <div>
            <span className="s-label">{t('Обо мне', 'About', 'Дар бораи ман')}</span>
            <p>
              {t(
                'Живу в Душанбе. Мне нравится самому пройти весь путь — от идеи за кофе до готового сайта.',
                'Based in Dushanbe. I like going the whole way myself — from an idea over coffee to the finished site.',
                'Дар Душанбе зиндагӣ мекунам. Аз суҳбати аввал то оғози кор бо шумо ҳастам.',
              )}
            </p>
            <p className="s-muted">
              {PROJECTS} {t('проектов', 'projects', 'лоиҳа')}
            </p>
          </div>
        </motion.section>

        {reviews.length > 0 && (
          <motion.section className="s-wrap s-reviews" {...rise}>
            <span className="s-label">{t('Отзывы', 'Reviews', 'Андешаҳо')}</span>
            <div>
              {reviews.map((r) => (
                <figure key={r.name + r.text.slice(0, 16)}>
                  <blockquote>«{r.text}»</blockquote>
                  <figcaption>{[r.name, r.company].filter(Boolean).join(' · ')}</figcaption>
                </figure>
              ))}
            </div>
          </motion.section>
        )}

        <motion.section id="contact" className="s-wrap s-contact" {...rise}>
          <span className="s-label">{t('Контакты', 'Contact', 'Тамос')}</span>
          <h2>{t('Есть проект? Напишите.', 'Have a project? Write to me.', 'Лоиҳа доред? Нависед.')}</h2>
          <div className="s-links">
            {links.map(([name, href]) => (
              <a key={name} href={href} target="_blank" rel="noreferrer">
                {name}
              </a>
            ))}
          </div>
          <a className="s-btn" href={start}>
            {discuss}
          </a>
        </motion.section>
      </main>

      <footer className="s-wrap s-foot">
        <span>© 2026 aly</span>
        <nav aria-label={t('Ещё', 'More', 'Дигар')}>
          {[
            ['/work', t('Все работы', 'All work', 'Ҳамаи корҳо')],
            ['/services', t('Услуги и цены', 'Services and prices', 'Хизматҳо ва нархҳо')],
            ['/reviews', t('Отзывы', 'Reviews', 'Андешаҳо')],
          ].map(([path, caption]) => (
            <a key={path} href={localePath(locale, path)}>
              {caption}
            </a>
          ))}
        </nav>
      </footer>
    </div>
  );
}

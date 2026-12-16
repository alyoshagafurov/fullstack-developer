'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, animate, useInView, useReducedMotion } from 'motion/react';
import { Logo } from '@/components/ui/Logo';
import { Voices, type Voice } from '@/components/home/Voices';
import { LiveDot, Stop } from '@/components/home/LiveDot';
import { useRow } from '@/components/home/useRow';
import { RowNav } from '@/components/home/RowNav';
import { site, PROJECTS } from '@/lib/content/site';
import { BriefForm } from '@/components/brief/BriefForm';
import type { BriefCopy } from '@/lib/content/brief';
import { localePath, type Locale } from '@/lib/i18n';

type Lang = Locale | 'tg';

export type Work = {
  id: string;
  /** The site's own header colour, behind the phone's status bar. */
  top: string;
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
// the brand's curve: slow start, quick middle, soft stop (app/tokens.css, --ease-dot)
const ease = [0.65, 0, 0.15, 1] as const;

function Chevron() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
function Arrow({ external }: { external?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      {external ? <path d="M7 17 17 7M8 7h9v9" /> : <path d="M5 12h14M13 6l6 6-6 6" />}
    </svg>
  );
}
/**
 * «сказал — сделал.» over the cherry disc, as on the owner's poster.
 *
 * Two copies of the phrase lie exactly on top of each other: black on the
 * page, and cream inside a cherry layer cut to a circle by clip-path. Where
 * the circle crosses a letter, the letter changes colour. As the page opens
 * the circle grows out of a dot (studio.css, p-disc).
 */
function Slogan({ lines }: { lines: [string, string] }) {
  const words = (
    <span className="p-words">
      <span>{lines[0]}</span>
      <span>{lines[1]}</span>
    </span>
  );
  return (
    <>
      <p className="p-layer">{words}</p>
      <div className="p-layer p-disc" aria-hidden>
        {words}
      </div>
    </>
  );
}

/**
 * The works, side by side. Scrolling down goes straight past; to look through
 * them you swipe, drag, scroll sideways or press the arrows.
 */
function Rail({
  count,
  head,
  children,
  intro,
  t,
}: {
  count: number;
  head: ReactNode;
  intro: ReactNode;
  children: ReactNode;
  t: (r: string, e: string, g: string) => string;
}) {
  const row = useRow(count);
  return (
    <section id="work" className="h-sec" aria-label={t('Работы', 'Work', 'Корҳо')}>
      <div className="s-wrap h-head">
        {head}
      </div>
      {intro}
      <div className="s-wrap h-tools">
        <RowNav at={row.at} count={count} go={row.go} className="h-nav" labels={[t('Назад', 'Previous', 'Пеш'), t('Дальше', 'Next', 'Баъдӣ')]} />
      </div>
      <div ref={row.ref} className="h-track">
        {children}
      </div>
      <div className="s-wrap h-bar" aria-hidden>
        <i style={{ transform: `scaleX(${Math.max(0.04, row.progress)})` }} />
      </div>
    </section>
  );
}

/**
 * A screen that scrolls by itself: one tall picture of the real site moved
 * inside the glass by CSS (see .c-scroll), only while the card is in view.
 * Its first screen, a small file, lies underneath, so the glass is never
 * empty on a slow connection; the scroll starts once the tall one is here.
 */
function Screen({ id, size, alt }: { id: string; size: 'desktop' | 'phone'; alt: string }) {
  const tall = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState(false);
  // a cached picture can finish before React is there to hear it
  useEffect(() => {
    if (tall.current?.complete && tall.current.naturalHeight > 1) setReady(true);
  }, []);
  return (
    <div className={'c-screen' + (ready ? ' ready' : '')}>
      <img className="c-first" src={`/cases/top/${id}-${size}.webp`} alt="" loading="lazy" decoding="async" />
      <picture>
        {/* no laptop on a phone (studio.css), so its picture is not fetched there */}
        {size === 'desktop' && (
          <source media="(max-width: 700px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
        )}
        <img
          ref={tall}
          className="c-scroll"
          src={`/cases/long/${id}-${size}.webp`}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setReady(true)}
        />
      </picture>
    </div>
  );
}

/** The cover of one project: the owner's own image, or a laptop and a phone with the live site on them. */
function Cover({ work, title }: { work: Work; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { amount: 0.35 });
  const { desktop, mobile } = work.cover;
  if (desktop || mobile) {
    return (
      <picture>
        {mobile && <source media="(max-width: 760px)" srcSet={mobile} />}
        <img className="c-cover" src={desktop ?? mobile ?? ''} alt={title} loading="lazy" />
      </picture>
    );
  }
  return (
    <div ref={box} className={'c-devices' + (seen ? ' play' : '')} style={{ '--top': work.top } as React.CSSProperties}>
      <div className="c-laptop">
        <div className="c-lid">
          <Screen id={work.id} size="desktop" alt={title} />
        </div>
        <div className="c-base" />
      </div>
      <div className="c-phone">
        <Screen id={work.id} size="phone" alt="" />
      </div>
    </div>
  );
}

type Props = {
  locale: Locale;
  crmPrice: string | null;
  works: Work[];
  reviews: Voice[];
  brief: { main: BriefCopy; tg: BriefCopy };
};
/** A number that counts up once it scrolls into view; the final value is in the HTML from the start. */
function Count({ to, still }: { to: number; still: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  useEffect(() => {
    const el = ref.current;
    if (!seen || still || !el) return;
    // it keeps the width of the final number: the sign beside it stands still
    const { style } = el;
    const free = () => (style.display = style.width = style.textAlign = '');
    const { width } = el.getBoundingClientRect();
    Object.assign(style, { display: 'inline-block', width: `${width}px`, textAlign: 'right' });
    const run = animate(0, to, { duration: 1.6, ease, onUpdate: (v) => (el.textContent = String(Math.round(v))), onComplete: free });
    return () => {
      run.stop();
      free();
    };
  }, [seen, still, to]);
  return <span ref={ref}>{to}</span>;
}

/** The last frame of everything the brand makes: the logo, and the live dot drops into it. */
function End({ line }: { line: string }) {
  return (
    <section className="e-sec">
      <div className="s-wrap">
        <Logo className="" />
        <p>{line}</p>
      </div>
    </section>
  );
}

export function Studio({ locale, crmPrice, works, reviews, brief }: Props) {
  const [lang, setLang] = useState<Lang>(locale);
  const t = (r: string, e: string, g: string) => (lang === 'ru' ? r : lang === 'tg' ? g : e);
  const [menu, setMenu] = useState(false),
    [languages, setLanguages] = useState(false),
    [stuck, setStuck] = useState(false),
    [dark, setDark] = useState(false),
    [pin, setPin] = useState<'open' | 'dot' | 'gone'>('open');
  const reduced = !!useReducedMotion();
  const ask = useRef<HTMLDialogElement>(null);
  const [asking, setAsking] = useState(false);
  function openAsk() {
    setMenu(false);
    setAsking(true);
    ask.current?.showModal();
  }
  useEffect(() => {
    const check = () => {
      setStuck(window.scrollY > 40);
      // the phone's pinned button: open on the first screen, at the numbers and at
      // the questions; a circle in between; away once the last screen brings its own
      const middle = window.innerHeight / 2;
      const at = (q: string) => {
        const r = document.querySelector(q)?.getBoundingClientRect();
        return !!r && r.top < middle && r.bottom > middle;
      };
      const last = document.querySelector('.z-sec')?.getBoundingClientRect().top ?? Infinity;
      // black is lost on black: over a black band the button turns cream
      const under = window.innerHeight - 52;
      setDark(
        [...document.querySelectorAll('.aly26 [data-tone="dark"]')].some((el) => {
          const r = el.getBoundingClientRect();
          return r.top < under && r.bottom > under;
        }),
      );
      setPin(last < window.innerHeight * 0.7 ? 'gone' : window.scrollY < 60 || at('.n-sec') || at('.f-sec') ? 'open' : 'dot');
    };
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

  // the form's own page, for anyone without JavaScript; with it, the questions open over the page
  const start = localePath(locale, '/start') + (lang === 'tg' ? '?ui=tg' : '');
  const discuss = t('Оставить заявку', 'Leave a request', 'Дархост гузоред');
  const nav = [
    ['#work', t('Работы', 'Work', 'Корҳо')],
    [localePath(locale, '/services'), t('Услуги', 'Services', 'Хизматҳо')],
    ['#about', t('Обо мне', 'About', 'Дар бораи ман')],
    ['#contact', t('Контакты', 'Contact', 'Тамос')],
  ];
  const slogan: [string, string] =
    lang === 'ru' ? ['сказал —', 'сделал.'] : lang === 'tg' ? ['гуфтам —', 'кардам.'] : ['said —', 'done.'];
  // The page's h1 is a plain sentence; its joints (", " and " and ") are drawn as dots.
  const services =
    lang === 'ru'
      ? (['Сайты', ', ', 'интернет-магазины', ' и ', 'Telegram-боты', ' в Душанбе'] as const)
      : lang === 'tg'
        ? (['Сомонаҳо', ', ', 'мағозаҳои онлайн', ' ва ', 'ботҳои Telegram', ' дар Душанбе'] as const)
        : (['Websites', ', ', 'online stores', ' and ', 'Telegram bots', ' in Dushanbe'] as const);
  const kinds: Record<string, [string, string]> = {
    autoshine: ['AutoShine', t('Магазин автокосметики', 'Car care store', 'Мағозаи автокосметика')],
    arusdomod: ['ArusDomod', t('Свадебные наряды', 'Bridal wear', 'Либосҳои арӯсӣ')],
    mimi: ['mimi', t('Сайт маркетингового агентства', 'Marketing agency website', 'Сомонаи агентии маркетинг')],
    forma: ['FORMA', t('Мебельный магазин', 'Furniture store', 'Мағозаи мебел')],
  };
  const facts: [ReactNode, string][] = [
    [<><Count to={parseInt(PROJECTS)} still={reduced} /><Stop at="facts" sign>+</Stop></>, t('проектов', 'projects', 'лоиҳа')],
    [<Count to={4} still={reduced} />, t('года во фрилансе', 'years freelancing', 'сол дар фриланс')],
    [null, t('Душанбе и за рубежом', 'Dushanbe and abroad', 'Душанбе ва хориҷа')],
    [<Count to={3} still={reduced} />, t('языка', 'languages', 'забон')],
  ];
  const numbers: [ReactNode, string][] = [
    ['2–3', t('дня до бесплатного черновика', 'days to a free draft', 'рӯз то тарҳи ройгон')],
    [<><Count to={50} still={reduced} /><Stop at="percent" sign>%</Stop></>, t('предоплата — только если черновик понравился', 'upfront — only if you like the draft', 'пешпардохт — танҳо агар тарҳ писанд ояд')],
  ];
  const crmRu = crmPrice ?? 'по запросу';
  const crmEn = crmPrice ?? 'on request';
  const crmTg = crmPrice?.replace(/^от\s+/i, 'аз ').replace(/сомони/gi, 'сомонӣ') ?? 'бо дархост';
  const faq = [
    [
      t('Сколько стоит?', 'How much does it cost?', 'Чанд пул меистад?'),
      t(
        `Сайт — от $320, интернет-магазин — от $540, Telegram-бот — от $160, CRM — ${crmRu}. Точную цену называю, когда разберём задачу.`,
        `A website from $320, an online store from $540, a Telegram bot from $160, a CRM ${crmEn}. I name the exact price once we go through the task.`,
        `Сомона — аз $320, мағозаи онлайн — аз $540, боти Telegram — аз $160, CRM — ${crmTg}. Нархи аниқро баъди баррасии вазифа мегӯям.`,
      ),
    ],
    [
      t('Как быстро будет результат?', 'How soon will I see something?', 'Натиҷа кай мешавад?'),
      t(
        'Первый черновик — через 2–3 дня после разговора, бесплатно.',
        'The first draft comes 2–3 days after we talk, free of charge.',
        'Тарҳи аввал — 2–3 рӯз баъди суҳбат, ройгон.',
      ),
    ],
    [
      t('Как проходит оплата?', 'How does payment work?', 'Пардохт чӣ тавр мегузарад?'),
      t(
        'Сначала бесплатный черновик. Понравился — предоплата 50%, остальное по готовности.',
        'First a free draft. If you like it, 50% upfront and the rest when it’s done.',
        'Аввал тарҳи ройгон. Агар писанд ояд — 50% пешпардохт, боқимонда баъди тайёр шудан.',
      ),
    ],
    [
      t('Можно без технического задания?', 'Can I come without a spec?', 'Бе супориши техникӣ мумкин аст?'),
      t(
        'Да. Опишите задачу своими словами — коротко, как получится. В форме можно выбрать «Не знаю».',
        'Yes. Describe the task in your own words, however short. The form has an “I don’t know” option.',
        'Ҳа. Вазифаро бо суханони худ нависед — кӯтоҳ, чӣ хел ки шавад. Дар форма «Намедонам»-ро интихоб кардан мумкин.',
      ),
    ],
    [
      t('На каком языке можно общаться?', 'Which languages do you speak?', 'Бо кадом забон гап задан мумкин?'),
      t(
        'На русском, таджикском или английском. Сайт тоже может быть на нескольких языках — сайт mimi, например, на трёх.',
        'Russian, Tajik or English. The site can be multilingual too — mimi’s site has three languages.',
        'Бо русӣ, тоҷикӣ ё англисӣ. Сомона ҳам метавонад бисёрзабона бошад — масалан, сомонаи mimi се забон дорад.',
      ),
    ],
    [
      t('Только клиенты из Душанбе?', 'Only clients from Dushanbe?', 'Танҳо мизоҷони Душанбе?'),
      t(
        'Нет. Работаю из Душанбе с клиентами из Таджикистана и других стран.',
        'No. I work from Dushanbe with clients in Tajikistan and other countries.',
        'Не. Аз Душанбе бо мизоҷони Тоҷикистон ва дигар кишварҳо кор мекунам.',
      ),
    ],
  ];
  function languageUrl(l: Lang) {
    if (typeof window === 'undefined') return localePath(l === 'en' ? 'en' : 'ru');
    const url = new URL(location.href);
    url.pathname = l === 'en' ? '/' : '/ru';
    url.searchParams.set('lang', l === 'en' ? 'en' : 'ru');
    if (l === 'tg') url.searchParams.set('ui', 'tg');
    else url.searchParams.delete('ui');
    return url.href;
  }
  const rise = reduced
    ? {}
    : {
        initial: { opacity: 0, y: 24 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: '0px 0px -10% 0px' },
        transition: { duration: 0.8, ease },
      };

  return (
    <div
      className="aly26"
      lang={lang}
      id="top"
      onClick={(e) => {
        if (languages) setLanguages(false);
        // every «Leave a request» opens the questions over the page
        const link = (e.target as HTMLElement).closest('a');
        if (link && link.getAttribute('href') === start && !e.metaKey && !e.ctrlKey) {
          e.preventDefault();
          openAsk();
        }
      }}
    >
      <header className={'s-nav' + (stuck || menu ? ' solid' : '')}>
        <div className="s-wrap">
          <a href="#top" className="s-logo" aria-label="aly." onClick={() => setMenu(false)}>
            <Logo drop className="" />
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
            <a className="s-btn" href={start} aria-label={discuss}>
              <span className="long">{discuss}</span>
              <span className="short" aria-hidden>
                {t('Заявка', 'Request', 'Дархост')}
              </span>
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
        <section className="p-hero">
          <div className={'p-stage ' + lang}>
            <Slogan lines={slogan} />
            <Stop at="hero" />
            <div className="s-wrap p-foot">
              <h1>
                {services[0]}
                <i>{services[1]}</i>
                {services[2]}
                <i>{services[3]}</i>
                {services[4]}
                <span className="sr-only">{services[5]}</span>
              </h1>
              <a className="p-cta" data-pin={pin} data-dark={dark || undefined} href={start} aria-label={discuss}>
                <span>{discuss}</span>
                <i>
                  <Arrow />
                </i>
              </a>
            </div>
          </div>
        </section>

        <section className="s-wrap" aria-label={t('Коротко', 'In short', 'Кӯтоҳ')}>
          <ul className="k-row">
            {facts.map(([figure, caption]) => (
              <li key={caption}>
                {figure && <b>{figure}</b>}
                <span>{caption}</span>
              </li>
            ))}
          </ul>
        </section>

        <Rail
          count={works.length}
          t={t}
          head={
            <>
              <h2>
                {t('Работы', 'Work', 'Корҳо')}
                <Stop at="work">
                  <span>{t('сделано.', 'done.', 'кардам.')}</span>
                </Stop>
              </h2>
              <p className="h-total">
                <b>{PROJECTS}</b> {t('проектов', 'projects', 'лоиҳа')}
              </p>
            </>
          }
          intro={
            <motion.div className="s-wrap" aria-hidden {...rise}>
              <div className="p-fan">
                {works.map((w, i) => (
                  <span key={w.id} className="p-shot" style={{ '--i': i, '--n': works.length } as React.CSSProperties}>
                    <picture>
                      <source media="(max-width: 900px)" srcSet={`/cases/top/${w.id}-phone.webp`} />
                      <img src={`/cases/top/${w.id}-desktop.webp`} alt="" width={1200} height={750} loading="lazy" />
                    </picture>
                  </span>
                ))}
              </div>
            </motion.div>
          }
        >
          {works.map((w) => {
            const [title, kind] = kinds[w.id];
            const href = w.href && !w.external ? localePath(locale, w.href) : (w.href ?? undefined);
            return (
              <article key={w.id} className="h-card">
                <a
                  href={href}
                  {...(w.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                  className="c-card"
                >
                  <div className="c-text">
                    <div>
                      <h3>{title}</h3>
                      <p>
                        {kind}
                        {w.concept ? ' · ' + t('концепт', 'concept', 'консепт') : w.year && ' · ' + w.year}
                      </p>
                    </div>
                    <span className="c-go">
                      {t('Смотреть', 'View', 'Дидан')}
                      <Arrow external={w.external} />
                    </span>
                  </div>
                  <div className="c-art">
                    <Cover work={w} title={title} />
                  </div>
                </a>
              </article>
            );
          })}
        </Rail>

        <section className="n-sec" data-tone="dark" aria-label={t('Цифры', 'Numbers', 'Рақамҳо')}>
          <div className="s-wrap n-grid">
            {numbers.map(([value, caption], i) => (
              <motion.div key={i} className="n-item" {...rise} initial={reduced ? undefined : { opacity: 0 }} whileInView={reduced ? undefined : { opacity: 1 }} transition={{ duration: 0.9, ease, delay: i * 0.08 }}>
                <b>{value}</b>
                <span>{caption}</span>
              </motion.div>
            ))}
          </div>
        </section>

        <section id="about" className="a-sec">
          <div className="s-wrap a-grid">
            <div className="a-photo">
              <Stop at="about" />
              <motion.figure className="a-big" {...rise}>
                <img
                  src="/me/blue-street.webp"
                  alt={t('Алишер с ноутбуком в кафе на улице', 'Alisher with his laptop at a street café', 'Алишер бо ноутбук дар қаҳвахонаи кӯча')}
                  width={1400}
                  height={2489}
                  loading="lazy"
                />
              </motion.figure>
            </div>
            <div className="a-text">
              <motion.p className="a-name" {...rise}>
                {t('Алишер Гафуров', 'Alisher Gafurov', 'Алишер Ғафуров')}
              </motion.p>
              <motion.p className="a-line" {...rise}>
                {t('Живу в Душанбе. Мне нравится ', 'Based in Dushanbe. I like going the whole way ', 'Дар Душанбе зиндагӣ мекунам. Ба ман маъқул аст, ки тамоми роҳро ')}
                <em>{t('самому', 'myself', 'худам')}</em>
                {t(
                  ' пройти весь путь — от идеи за кофе до готового сайта.',
                  ' — from an idea over coffee to the finished site.',
                  ' тай кунам — аз ғоя сари қаҳва то сомонаи тайёр.',
                )}
              </motion.p>
              <div className="a-small">
                <Stop at="call" />
                <motion.figure {...rise}>
                  <img
                    src="/me/call.webp"
                    alt={t('Алишер на созвоне', 'Alisher on a call', 'Алишер ҳангоми суҳбат')}
                    width={1125}
                    height={2000}
                    loading="lazy"
                  />
                </motion.figure>
              </div>
            </div>
          </div>
        </section>

        <Voices voices={reviews} t={t} />

        <section className="s-wrap f-sec" aria-labelledby="faq-title">
          <motion.h2 id="faq-title" {...rise}>
            {t('Вопросы', 'Questions', 'Саволҳо')}
          </motion.h2>
          <div className="f-list">
            {faq.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <i aria-hidden />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="contact" className="z-sec" data-tone="dark" aria-labelledby="contact-title">
          <div className="s-wrap">
            <h2 id="contact-title" className="z-title">
              {t('Есть проект?', 'Got a project?', 'Лоиҳа доред?')}
            </h2>
            <div className="z-foot">
                <a className="z-cta" href={start}>
                  <span>{discuss}</span>
                  <i>
                    <Stop at="ask" />
                    <Arrow />
                  </i>
                </a>
              <div className="z-links">
                {links.map(([name, href]) => (
                  <a key={name} href={href} target="_blank" rel="noreferrer">
                    {name}
                    <Arrow external />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        <End line={t('сайты, которые продают', 'websites that sell', 'сомонаҳое, ки мефурӯшанд')} />
      </main>

      <dialog
        ref={ask}
        className="b-dialog"
        aria-label={discuss}
        onClose={() => setAsking(false)}
        onClick={(e) => {
          if (e.target === ask.current) ask.current?.close();
        }}
      >
        <div className="b-sheet" data-tone="light">
          <button type="button" className="b-close" onClick={() => ask.current?.close()} aria-label={t('Закрыть', 'Close', 'Пӯшидан')}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
          {asking && <BriefForm key={lang} lang={locale} compact copy={lang === 'tg' ? brief.tg : brief.main} onDone={() => ask.current?.close()} />}
        </div>
      </dialog>

      <LiveDot />

      <footer className="s-wrap s-foot">
        <span>© 2026 aly.</span>
        <nav aria-label={t('Ещё', 'More', 'Дигар')}>
          {[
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

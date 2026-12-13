'use client';
import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Logo } from '@/components/ui/Logo';
import { site, PROJECTS } from '@/lib/content/site';
import { localePath, type Locale } from '@/lib/i18n';
import { QuickRequest, type Lang } from './QuickRequest';
import type { BriefCopy } from '@/lib/content/brief';
import type { VoiceReview } from '@/lib/content/placeholders';

const paths = {
  arrow: 'M5 19 19 5M5 5h14v14',
  chev: 'm6 9 6 6 6-6',
  close: 'M5 5l14 14M5 19 19 5',
  menu: 'M2 8h20M2 16h20',
  telegram: 'M2 11 21 3l-3 18-7-5-4 3v-5l10-8-12 7zM7 14l4 2',
  whatsapp:
    'M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.7zM8.5 8.5c0 3.5 3.5 7 7 7l1.5-1.5-2-1.5-1 1c-1.5-.5-3-2-3.5-3.5l1-1L10 7z',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
  site: 'M3 5h18v14H3zM3 9h18',
  bag: 'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2',
  bot: 'M5 9h14v10H5zM12 5v4M9 14h.01M15 14h.01M2 13v3M22 13v3',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  quote: 'M7 7h4v4c0 3-2 5-4 6M15 7h4v4c0 3-2 5-4 6',
};
function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[name]} />
    </svg>
  );
}
const contact = site.contact;
const tg = 'https://t.me/' + contact.telegram;
const wa = 'https://wa.me/' + contact.whatsapp;
const ig = 'https://instagram.com/' + contact.instagram;

function Time() {
  const [clock, set] = useState('');
  useEffect(() => {
    const tick = () =>
      set(
        new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Dushanbe', hour: '2-digit', minute: '2-digit' }),
      );
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);
  return <time>{clock}</time>;
}

/** A laptop and a phone with real screens. A screen recording, once there is one, plays in the laptop. */
function Devices({ desktop, phone, title, eager, video }: { desktop: string; phone: string; title: string; eager?: boolean; video?: string | null }) {
  const loading = eager ? 'eager' : 'lazy';
  return (
    <div className="hm-devices">
      <div className="hm-laptop">
        <div className="hm-screen">
          {video ? (
            <video src={video} poster={desktop} autoPlay muted loop playsInline aria-label={title} />
          ) : (
            <img src={desktop} alt={title} width={1200} height={750} loading={loading} fetchPriority={eager ? 'high' : undefined} />
          )}
        </div>
      </div>
      <div className="hm-phone">
        <img src={phone} alt="" width={420} height={880} loading={loading} />
      </div>
    </div>
  );
}

/** Shown only while the site runs locally: a gap only the owner can fill. */
function Todo({ children }: { children: string }) {
  return <p className="hm-todo">TODO · {children}</p>;
}

function Head({ label, title }: { label: string; title?: string }) {
  return (
    <div className="hm-head">
      <span>{label}</span>
      {title && <h2>{title}</h2>}
    </div>
  );
}

type Props = {
  briefCopy: BriefCopy;
  locale: Locale;
  cases: { slug: string; title: string; liveUrl: string | null }[];
  reviews: { name: string; company: string | null; text: string }[];
  voices: VoiceReview[];
  heroVideo: string | null;
  showTodo: boolean;
};
export function Studio({ locale, cases, reviews, voices, heroVideo, showTodo, briefCopy }: Props) {
  const [lang, setLang] = useState<Lang>(locale);
  const t = (r: string, e: string, g: string) => (lang === 'ru' ? r : lang === 'tg' ? g : e);
  const [menu, setMenu] = useState(false),
    [languages, setLanguages] = useState(false),
    [stuck, setStuck] = useState(false);
  const [reference, setReference] = useState('');
  const reduced = useReducedMotion();
  useEffect(() => {
    const check = () => setStuck(window.scrollY > 60);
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
  const nav = [
    ['work', t('Работы', 'Work', 'Корҳо')],
    ['services', t('Услуги', 'Services', 'Хизматҳо')],
    ['about', t('Обо мне', 'About', 'Дар бораи ман')],
    ['builder', t('Контакты', 'Contact', 'Тамос')],
  ];
  const discuss = t('Обсудить проект', 'Discuss your project', 'Лоиҳаро муҳокима кунем');

  const projects = [
    {
      id: 'autoshine',
      title: 'AutoShine',
      link: null,
      kind: t('Магазин автокосметики', 'Car care store', 'Мағозаи автокосметика'),
      before: t('4000 товаров, которые никто не видел.', '4,000 products nobody could see.', '4000 мол, ки касе намедид.'),
      after: t(
        'Теперь их видно онлайн — с поиском и наличием.',
        'Now they are online, with search and stock levels.',
        'Акнун онҳо онлайн намоёнанд — бо ҷустуҷӯ ва мавҷудият.',
      ),
    },
    {
      id: 'arusdomod',
      title: 'ArusDomod',
      link: 'https://arusdomod.shop',
      kind: t('Свадебный салон', 'Bridal boutique', 'Толори арӯсӣ'),
      before: '',
      after: t(
        'Свадебные наряды теперь можно посмотреть до визита в салон.',
        'Wedding outfits can now be browsed before a visit to the salon.',
        'Акнун либосҳои арӯсиро пеш аз омадан ба толор дидан мумкин аст.',
      ),
    },
    {
      id: 'mimi',
      title: 'mimi',
      link: 'https://www.mimitj.agency',
      kind: t('Маркетинговое агентство', 'Marketing agency', 'Агентии маркетинг'),
      before: '',
      after: t(
        'Работы агентства, тарифы и заявка на аудит на трёх языках.',
        'Agency work, packages and an audit request in three languages.',
        'Корҳои агентӣ, нархҳо ва дархост барои аудит бо се забон.',
      ),
    },
    {
      id: 'forma',
      title: 'FORMA',
      concept: true,
      link: 'https://forma-showroom-nu.vercel.app/',
      kind: t('Мебельный магазин', 'Furniture store', 'Мағозаи мебел'),
      before: '',
      after: t(
        'Покупатель сам меняет цвет и размер дивана и отправляет подборку в салон.',
        'Shoppers change the sofa’s colour and size themselves and send their picks to the showroom.',
        'Харидор худаш рангу андозаи диванро иваз карда, интихобашро ба мағоза мефиристад.',
      ),
    },
  ];
  const shot = (id: string, device: 'desktop' | 'phone') => `/cases/top/${id}-${device}.webp`;

  const pains = [
    t(
      '«Сколько стоит?» — сто раз в день в директе.',
      '“How much is it?” — a hundred times a day in your DMs.',
      '«Нархаш чанд?» — рӯзе сад бор дар директ.',
    ),
    t(
      'Клиент написал ночью и ушёл, пока вы спали.',
      'A customer wrote at night and left while you were asleep.',
      'Мизоҷ шабона навишт ва то шумо дар хоб будед, рафт.',
    ),
    t(
      'Товар есть, но его никто не видит.',
      'You have the products, but nobody sees them.',
      'Мол ҳаст, вале касе онро намебинад.',
    ),
  ];
  const steps = [
    [t('Рассказываете, что нужно.', 'You tell me what you need.', 'Мегӯед, ки чӣ лозим аст.'), t('15 минут.', '15 minutes.', '15 дақиқа.')],
    [
      t('Через 2–3 дня получаете черновик.', 'In 2–3 days you get a draft.', 'Пас аз 2–3 рӯз тарҳи аввалро мегиред.'),
      t('Бесплатно.', 'Free.', 'Ройгон.'),
    ],
    [
      t('Нравится — вносите 50%, и мы доделываем.', 'Like it? Pay 50% and we finish it.', 'Писанд омад — 50% пардохт мекунед ва мо онро ба охир мерасонем.'),
      '',
    ],
  ];
  const from = (price: string) => t('от ', 'from ', 'аз ') + price;
  const services: { icon: keyof typeof paths; title: string; line: string; price: string | null; slug: string; image?: string }[] = [
    {
      icon: 'site',
      title: t('Сайт', 'Website', 'Сомона'),
      line: t('Чтобы вас находили и вам доверяли.', 'So people find you and trust you.', 'То шуморо ёбанд ва ба шумо бовар кунанд.'),
      price: '$320',
      slug: 'sites',
      image: shot('mimi', 'desktop'),
    },
    {
      icon: 'bag',
      title: t('Интернет-магазин', 'Online store', 'Мағозаи онлайн'),
      line: t('Чтобы покупали без переписки.', 'So people buy without endless messages.', 'То бе мукотибаи дароз харанд.'),
      price: '$540',
      slug: 'ecommerce',
      image: shot('autoshine', 'desktop'),
    },
    {
      icon: 'bot',
      title: t('Telegram-бот и Mini App', 'Telegram bot and Mini App', 'Боти Telegram ва Mini App'),
      line: t('Чтобы отвечал вместо вас 24/7.', 'So it answers for you 24/7.', 'То ба ҷои шумо 24/7 ҷавоб диҳад.'),
      price: '$160',
      slug: 'telegram-bots',
    },
    {
      icon: 'grid',
      title: t('Приложения и CRM', 'Apps and CRM', 'Барномаҳо ва CRM'),
      line: t(
        'Чтобы видеть заказы, деньги и сотрудников в одном месте.',
        'To see orders, money and staff in one place.',
        'То фармоишҳо, пул ва кормандонро дар як ҷо бинед.',
      ),
      price: null,
      slug: 'web-apps',
    },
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
  const rememberProject = (title: string) => {
    setReference(title);
    try {
      if (title) sessionStorage.setItem('aly-home-example', title);
      else sessionStorage.removeItem('aly-home-example');
    } catch {}
  };
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('aly-home-example');
      if (saved && projects.some((p) => p.title === saved)) setReference(saved);
    } catch {}
  }, []);
  /** Every «Обсудить проект» lands on the form at the end of the page. */
  const go = (project: string) => {
    if (project) rememberProject(project);
    document.getElementById('builder')?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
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
      <header className={'a-nav ' + (stuck || menu ? 'solid' : '')}>
        <div className="a-wrap">
          <a href="#top" className="a-logo" aria-label="aly" onClick={() => setMenu(false)}>
            <Logo priority className="invert" />
          </a>
          <nav className={menu ? 'expanded' : ''}>
            {nav.map(([id, title]) => (
              <a key={id} href={'#' + id} onClick={() => setMenu(false)}>
                {title}
              </a>
            ))}
          </nav>
          <div className="a-tools">
            <div className="a-langs">
              <button
                aria-expanded={languages}
                aria-label={t('Язык', 'Language', 'Забон')}
                onClick={(e) => {
                  e.stopPropagation();
                  setLanguages(!languages);
                }}
              >
                {lang === 'tg' ? 'TJ' : lang.toUpperCase()}
                <Icon name="chev" />
              </button>
              {languages && (
                <div>
                  {(['ru', 'tg', 'en'] as const).map((l, i) => (
                    <a key={l} href={languageUrl(l)} hrefLang={l === 'tg' ? 'tg' : l} aria-current={l === lang ? 'true' : undefined}>
                      {['Русский', 'Тоҷикӣ', 'English'][i]}
                    </a>
                  ))}
                </div>
              )}
            </div>
            <button
              className="a-pill pale"
              onClick={() => {
                setMenu(false);
                go('');
              }}
            >
              {discuss}
            </button>
            <button
              className="a-burger"
              aria-label={t('Меню', 'Menu', 'Меню')}
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              <Icon name={menu ? 'close' : 'menu'} />
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* 1. First screen */}
        <section className="hm-hero">
          <div className="a-wrap hm-hero-grid">
            <div className="hm-hero-copy">
              <h1>
                {t('Клиенты ищут вас в интернете.', 'Customers look for you online.', 'Мизоҷон шуморо дар интернет меҷӯянд.')}{' '}
                <span>{t('Что они находят?', 'What do they find?', 'Чӣ меёбанд?')}</span>
              </h1>
              <p>
                {t(
                  'Сайты, магазины и Telegram-боты для бизнеса в Душанбе.',
                  'Websites, online stores and Telegram bots for businesses in Dushanbe.',
                  'Сомонаҳо, мағозаҳои онлайн ва ботҳои Telegram барои тиҷорат дар Душанбе.',
                )}
              </p>
              <a
                className="a-pill primary hm-cta"
                href="#builder"
                onClick={(e) => {
                  e.preventDefault();
                  go('');
                }}
              >
                {discuss}
                <Icon name="arrow" />
              </a>
              <small className="hm-promise">
                {t(
                  'Черновик за 2–3 дня · Оплата, только если понравится',
                  'A draft in 2–3 days · Pay only if you like it',
                  'Тарҳи аввал дар 2–3 рӯз · Пардохт — танҳо агар писанд ояд',
                )}
              </small>
              <div className="hm-person">
                <a href="#about">
                  <span className="a-avatar">
                    <img alt="" src="/me/blue-street.webp" width={44} height={44} />
                  </span>
                  <span>
                    {t('Алишер Гафуров', 'Alisher Gafurov', 'Алишер Ғафуров')}
                    <small>{t('Открыт для проектов', 'Available for projects', 'Лоиҳа қабул мекунам')}</small>
                  </span>
                </a>
                <span className="hm-clock">
                  <Icon name="globe" />
                  {t('Душанбе', 'Dushanbe', 'Душанбе')} <Time />
                </span>
              </div>
            </div>
            <Devices
              eager
              video={heroVideo}
              desktop={shot('autoshine', 'desktop')}
              phone={shot('arusdomod', 'phone')}
              title={t(
                'AutoShine на ноутбуке и ArusDomod на телефоне — сайты, которые я сделал',
                'AutoShine on a laptop and ArusDomod on a phone — sites I built',
                'AutoShine дар ноутбук ва ArusDomod дар телефон — сомонаҳое, ки ман сохтам',
              )}
            />
          </div>
        </section>

        {/* 2. Pain */}
        <section className="hm-section hm-pain">
          <div className="a-wrap">
            <Head label={t('Знакомо?', 'Sound familiar?', 'Шинос аст?')} />
            <ul>
              {pains.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* 3. Work */}
        <section id="work" className="hm-section hm-work">
          <div className="a-wrap">
            <Head
              label={t('Работы', 'Work', 'Корҳо')}
              title={t('Что я сделал для бизнеса', 'What I’ve built for businesses', 'Чӣ барои тиҷорат сохтаам')}
            />
            <div className="hm-cases">
              {projects.map((p) => {
                const live =
                  cases.find((c) => c.slug === p.id + '-shop' || c.slug === p.id + '-store')?.liveUrl || p.link;
                return (
                  <article key={p.id} id={'case-' + p.id} className="hm-case">
                    <Devices desktop={shot(p.id, 'desktop')} phone={shot(p.id, 'phone')} title={p.title} />
                    <div className="hm-case-info">
                      <span className="hm-kind">
                        {p.kind}
                        {p.concept && <b>{t('Концепт', 'Concept', 'Консепт')}</b>}
                      </span>
                      <h3>{p.title}</h3>
                      {p.before ? (
                        <p className="hm-change">
                          <s>{p.before}</s>
                          <span aria-hidden> → </span>
                          {p.after}
                        </p>
                      ) : (
                        <p className="hm-change">{p.after}</p>
                      )}
                      <div className="hm-case-actions">
                        <a
                          className="a-pill primary"
                          href="#builder"
                          onClick={(e) => {
                            e.preventDefault();
                            go(p.title);
                          }}
                        >
                          {t('Хочу похожий', 'I want one like this', 'Монандашро мехоҳам')}
                        </a>
                        {live && (
                          <a className="a-pill pale" href={live} target="_blank" rel="noreferrer">
                            {t('Открыть сайт', 'Visit site', 'Кушодани сайт')} ↗
                          </a>
                        )}
                      </div>
                      {showTodo && !p.concept && <Todo>{`отзыв клиента ${p.title} (текст, голосовое или скриншот)`}</Todo>}
                    </div>
                  </article>
                );
              })}
              {showTodo && <Todo>кейс ÁRUMI (каталог в Telegram): нужны скриншоты бота и ссылка</Todo>}
            </div>
          </div>
        </section>

        {/* 4. How I work */}
        <section className="hm-section hm-steps">
          <div className="a-wrap">
            <Head
              label={t('Как я работаю', 'How I work', 'Чӣ тавр кор мекунам')}
              title={t('Три шага без риска', 'Three steps, no risk', 'Се қадам бе хатар')}
            />
            <ol>
              {steps.map(([main, note], i) => (
                <li key={i}>
                  <span aria-hidden>{i + 1}</span>
                  <p>
                    {main} {note && <small>{note}</small>}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 5. Services */}
        <section id="services" className="hm-section hm-services">
          <div className="a-wrap">
            <Head
              label={t('Услуги', 'Services', 'Хизматҳо')}
              title={t('Что делаю и сколько стоит', 'What I do and what it costs', 'Чӣ мекунам ва нархаш чанд')}
            />
            <div className="hm-bento">
              {services.map((s) => (
                <a key={s.slug} href={localePath(locale, '/services/' + s.slug)} className={s.image ? 'wide' : ''}>
                  {s.image ? (
                    <img className="hm-thumb" src={s.image} alt="" width={1200} height={750} loading="lazy" />
                  ) : (
                    <span className="hm-icon">
                      <Icon name={s.icon} />
                    </span>
                  )}
                  <h3>{s.title}</h3>
                  <p>{s.line}</p>
                  {s.price ? (
                    <strong>{from(s.price)}</strong>
                  ) : (
                    showTodo && <Todo>цена «от» для приложений и CRM</Todo>
                  )}
                </a>
              ))}
            </div>
            <a className="hm-more" href={localePath(locale, '/prices')}>
              {t('Все цены', 'All prices', 'Ҳамаи нархҳо')} →
            </a>
          </div>
        </section>

        {/* 6. About */}
        <section id="about" className="hm-section hm-about">
          <div className="a-wrap">
            <div className="hm-pics">
              <img loading="lazy" src="/me/blue-street.webp" alt={t('Алишер Гафуров', 'Alisher Gafurov', 'Алишер Ғафуров')} width={1400} height={2489} />
              <img loading="lazy" src="/me/records.webp" alt="" width={1400} height={2489} />
            </div>
            <div>
              <Head label={t('Обо мне', 'About', 'Дар бораи ман')} title={t('Я Алишер', 'I’m Alisher', 'Ман Алишерам')} />
              <p>
                {t(
                  'Живу в Душанбе. За плечами больше 60 проектов для клиентов и для себя.',
                  'Based in Dushanbe. I’ve built over 60 projects for clients and for myself.',
                  'Дар Душанбе зиндагӣ мекунам. Барои худам ва мизоҷон зиёда аз 60 лоиҳа сохтаам.',
                )}
              </p>
              <p>
                {t(
                  'Мне нравится самому пройти весь путь. Обсудить с вами идею за кофе, нарисовать первые экраны, написать код и вместе открыть готовый сайт.',
                  'I like being there for the whole process. Talking through an idea over coffee, designing the first screens, writing code and opening the finished site together.',
                  'Аз суҳбати аввал то оғози кор бо шумо ҳастам. Тарҳро худам месозам, код менависам ва сомонаро ба кор медарорам.',
                )}
              </p>
              <ul className="hm-facts">
                <li>
                  <strong>{PROJECTS}</strong> {t('проектов', 'projects', 'лоиҳа')}
                </li>
                <li>{t('клиенты в Душанбе и за рубежом', 'clients in Dushanbe and abroad', 'мизоҷон дар Душанбе ва хориҷа')}</li>
                <li>
                  <strong>3</strong> {t('языка', 'languages', 'забон')}
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 7. Reviews */}
        {(reviews.length > 0 || voices.length > 0 || showTodo) && (
          <section className="hm-section hm-reviews">
            <div className="a-wrap">
              <Head label={t('Отзывы', 'Reviews', 'Андешаҳо')} title={t('Что говорят клиенты', 'What clients say', 'Мизоҷон чӣ мегӯянд')} />
              <div className="hm-review-grid">
                {reviews.map((r) => (
                  <figure key={r.name + r.text.slice(0, 20)}>
                    <Icon name="quote" />
                    <blockquote>{r.text}</blockquote>
                    <figcaption>{[r.name, r.company].filter(Boolean).join(' · ')}</figcaption>
                  </figure>
                ))}
                {voices.map((v) => (
                  <figure key={v.src} className="hm-voice">
                    <span className="hm-kind">{t('Голосовой отзыв', 'Voice review', 'Андешаи овозӣ')}</span>
                    <audio controls preload="none" src={v.src} />
                    <figcaption>{[v.name, v.company].filter(Boolean).join(' · ')}</figcaption>
                  </figure>
                ))}
                {showTodo && (
                  <>
                    <figure className="hm-voice">
                      <Todo>голосовой отзыв: файл .m4a/.mp3 → VOICE_REVIEWS в lib/content/placeholders.ts</Todo>
                      <audio controls preload="none" />
                    </figure>
                    <figure>
                      <Todo>скриншот отзыва из переписки</Todo>
                    </figure>
                  </>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 8. Not for everyone */}
        <section className="hm-section hm-notfor">
          <div className="a-wrap">
            <Head label={t('Кому я не подойду', 'Who I’m not for', 'Ба кӣ мувофиқ нестам')} />
            <p>
              {t(
                'Если нужно «подешевле и побыстрее» — я не самый дешёвый.',
                'If you want “cheaper and faster”, I’m not the cheapest.',
                'Агар «арзонтару зудтар» лозим бошад — ман аз ҳама арзон нестам.',
              )}
            </p>
            <p>
              <b>{t('Если нужен результат — давайте поговорим.', 'If you want results, let’s talk.', 'Агар натиҷа лозим бошад — биёед гап занем.')}</b>
            </p>
          </div>
        </section>

        {/* 9. Form and contacts */}
        <QuickRequest copy={briefCopy} lang={lang} reference={reference} clear={() => rememberProject('')} />
      </main>

      <footer className="hm-foot">
        <div className="a-wrap">
          <div className="a-social">
            <a href={tg} target="_blank" rel="noreferrer">
              Telegram ↗
            </a>
            <a href={wa} target="_blank" rel="noreferrer">
              WhatsApp ↗
            </a>
            <a href={ig} target="_blank" rel="noreferrer">
              Instagram ↗
            </a>
          </div>
          <nav className="a-subnav">
            {[
              ['work', t('Все работы', 'All work', 'Лоиҳаҳо')],
              ['reviews', t('Отзывы', 'Reviews', 'Андешаҳо')],
              ['prices', t('Цены', 'Prices', 'Нархҳо')],
              ['contacts', t('Контакты', 'Contact', 'Тамос')],
            ].map(([id, caption]) => (
              <a key={id} href={localePath(locale, '/' + id)}>
                {caption}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}


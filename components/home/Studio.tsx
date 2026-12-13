'use client';
import { useEffect, useState, useRef, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Laptop } from './Laptop';
import { Logo } from '@/components/ui/Logo';
import { site, PROJECTS } from '@/lib/content/site';
import { localePath, type Locale } from '@/lib/i18n';
import { QuickRequest, type Lang } from './QuickRequest';
import type { BriefCopy } from '@/lib/content/brief';

const paths = {
  arrow: 'M5 19 19 5M5 5h14v14',
  down: 'M12 3v18m-8-8 8 8 8-8',
  right: 'M3 12h18m-8-8 8 8-8 8',
  left: 'M21 12H3m8 8-8-8 8-8',
  chev: 'm6 9 6 6 6-6',
  close: 'M5 5l14 14M5 19 19 5',
  menu: 'M2 8h20M2 16h20',
  instagram: 'M8 3h8q5 0 5 5v8q0 5-5 5H8q-5 0-5-5V8q0-5 5-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17.5 6.5v.5',
  telegram: 'M2 11 21 3l-3 18-7-5-4 3v-5l10-8-12 7zM7 14l4 2',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
  plus: 'M3 12h18M12 3v18',
  minus: 'M3 12h18',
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

function Modal({ children, close, label }: { children: ReactNode; close: () => void; label: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="a-modal"
      data-lenis-prevent=""
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label={label}
    >
      <div>
        <button className="a-close" onClick={close} aria-label="×">
          <Icon name="close" />
        </button>
        {children}
      </div>
    </dialog>
  );
}

type Props = {
  briefCopy: BriefCopy;
  locale: Locale;

  cases: { slug: string; title: string; liveUrl: string | null }[];
  reviews: { name: string; company: string | null; text: string }[];
};
export function Studio({ locale, cases, reviews, briefCopy }: Props) {
  const [lang, setLang] = useState<Lang>(locale);
  const t = (r: string, e: string, g: string) => (lang === 'ru' ? r : lang === 'tg' ? g : e);
  const [menu, setMenu] = useState(false),
    [languages, setLanguages] = useState(false),
    [stuck, setStuck] = useState(false);
  const [show, setShow] = useState(false);
  const [preview, setPreview] = useState(0),
    [index, setIndex] = useState(0),
    [review, setReview] = useState(0),
    [service, setService] = useState(0);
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
    window.addEventListener('scroll', check);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('keydown', key);
    };
  }, []);
  const nav = [
    ['work', t('Проекты', 'Work', 'Лоиҳаҳо')],
    ['services', t('Услуги', 'Services', 'Хизматҳо')],
    ['builder', t('Заявка', 'Request', 'Дархост')],
    ['about', t('Обо мне', 'About', 'Дар бораи ман')],
  ];
  const discuss = t('Обсудить проект', 'Get in touch', 'Суҳбат кунем');
  const projects = [
    {
      id: 'forma',
      title: 'FORMA',
      link: 'https://forma-showroom-nu.vercel.app/',
      kind: t('Концепт мебельного магазина', 'Furniture store concept', 'Намунаи мағозаи мебел'),
      text: t(
        'Меняйте цвет и размер дивана. Сохраните понравившиеся модели и отправьте подборку в салон.',
        'Change the sofa size and colour, save favourites and send your selection to the showroom.',
        'Рангу андозаи диванро интихоб карда, рӯйхати мебелро ба мағоза фиристед.',
      ),
      color: '#bcc1a6',
    },
    {
      id: 'mimi',
      title: 'mimi',
      link: 'https://www.mimitj.agency',
      kind: t('Маркетинговое агентство', 'Marketing agency', 'Агентии маркетинг'),
      text: t(
        'Работы агентства, тарифы и заявка на аудит на трёх языках.',
        'Agency work, packages and an audit request in three languages.',
        'Корҳои агентӣ, нархҳо ва дархост барои аудит бо се забон.',
      ),
      color: '#cec5ee',
    },
    {
      id: 'arusdomod',
      title: 'ArusDomod',
      link: 'https://arusdomod.shop',
      kind: t('Свадебный салон', 'Bridal boutique', 'Толори арӯсӣ'),
      text: t(
        'Каталог свадебных нарядов с размерами, ценами и условиями проката.',
        'Browse wedding outfits, sizes, prices and rental terms.',
        'Либосҳои арӯсӣ, андозаҳо, нархҳо ва шартҳои иҷора.',
      ),
      color: '#9bc3b5',
    },
    {
      id: 'autoshine',
      title: 'AutoShine',
      link: null,
      kind: t('Магазин автокосметики', 'Car care store', 'Мағозаи автокосметика'),
      text: t(
        'Поиск по каталогу, наличие товара и корзина для оформления заказа.',
        'Search the catalogue, check stock and place an order.',
        'Ҷустуҷӯ, санҷиши мавҷудияти мол ва сабади фармоиш.',
      ),
      color: '#c6d4e7',
    },
  ] as const;
  const p = projects[preview];
  const capture = (id: string) => '/cases/' + id + (id === 'autoshine' ? '-store' : '');
  const shot = capture(p.id);
  const gallery = useRef<HTMLDivElement>(null);
  function move(by: number) {
    const el = gallery.current!;
    const card = el.children[index + by] as HTMLElement | undefined;
    if (card)
      el.scrollTo({
        left: card.offsetLeft - (el.children[0] as HTMLElement).offsetLeft,
        behavior: reduced ? 'instant' : 'smooth',
      });
  }
  useEffect(() => {
    const el = gallery.current!;
    const track = () => {
      const gap = (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
      if (gap) setIndex(Math.min(el.children.length - 1, Math.max(0, Math.round(el.scrollLeft / gap))));
    };
    track();
    el.addEventListener('scroll', track, { passive: true });
    window.addEventListener('resize', track);
    return () => {
      el.removeEventListener('scroll', track);
      window.removeEventListener('resize', track);
    };
  }, []);
  const services = [
    [
      t('Сайты', 'Websites', 'Сомонаҳо'),
      t(
        'Знакомят с вами, показывают работы и принимают заявки.',
        'Introduce your business, show your work and collect enquiries.',
        'Муаррифии корҳо ва қабули дархостҳо.',
      ),
      'sites',
    ],
    [
      t('Интернет-магазины', 'Online stores', 'Мағозаҳои онлайн'),
      t(
        'Каталог с фильтрами, корзина и управление заказами.',
        'A searchable catalogue, a cart and order management.',
        'Каталог, сабад ва идораи фармоишҳо.',
      ),
      'ecommerce',
    ],
    [
      t('Боты и Mini Apps', 'Bots and Mini Apps', 'Ботҳо ва Mini Apps'),
      t(
        'Запись, заказы и уведомления прямо в Telegram.',
        'Bookings, orders and updates inside Telegram.',
        'Сабти ном ва фармоишҳо дар Telegram.',
      ),
      'telegram-bots',
    ],
    [
      t('Приложения и CRM', 'Apps and CRM', 'Барномаҳо ва CRM'),
      t(
        'Создаю приложения для iOS и Android, личные кабинеты и системы учёта.',
        'I build iOS and Android apps, customer portals and business tools.',
        'Барномаҳо барои iOS ва Android, ҳуҷраҳои шахсӣ ва низомҳои баҳисобгирӣ.',
      ),
      'web-apps',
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
  const request = t('Оставить заявку', 'Send a request', 'Дархост фиристед');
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
          <a href="#top" className="a-logo" onClick={() => setMenu(false)}>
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
              <button aria-expanded={languages} onClick={() => setLanguages(!languages)}>
                {lang === 'tg' ? 'TJ' : lang.toUpperCase()}
                <Icon name="chev" />
              </button>
              {languages && (
                <div>
                  {(['ru', 'tg', 'en'] as const).map((l, i) => (
                    <a key={l} href={languageUrl(l)}>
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
      <section className="a-stage">
        <div className="a-headline">
          <h1>{t('Сайты и приложения', 'Websites and apps', 'Сомонаҳо ва барномаҳо')}</h1>
          <p>
            {t(
              'Дизайн и разработка для бизнеса в Душанбе.',
              'Design and development for businesses in Dushanbe.',
              'Тарроҳӣ ва таҳия барои тиҷорат дар Душанбе.',
            )}
          </p>
          <div className="a-ctas">
            <a className="a-pill primary" href="#builder">
              {request}
              <Icon name="arrow" />
            </a>
            <a href="#work">
              {t('Смотреть работы', 'View work', 'Дидани корҳо')}
              <Icon name="down" />
            </a>
          </div>
        </div>
        <Laptop />
        <div className="a-meta a-wrap">
          <a href="#about">
            <span className="a-avatar">
              <img alt="" src="/me/blue-street.webp" />
            </span>
            <span>
              {t('Алишер Гафуров', 'Alisher Gafurov', 'Алишер Ғафуров')}
              <small>{t('Открыт для проектов', 'Available for projects', 'Лоиҳа қабул мекунам')}</small>
            </span>
          </a>
          <span>
            <Icon name="globe" />
            {t('Душанбе', 'Dushanbe', 'Душанбе')} <Time />
          </span>
        </div>
      </section>
      <section id="work" className="a-work">
        <div className="a-wrap a-row">
          <h2>{t('Избранные работы', 'Selected work', 'Корҳои интихобӣ')}</h2>
          <div className="a-arrows">
            <span aria-live="polite">
              0{index + 1} / 0{projects.length}
            </span>
            <button
              disabled={index === 0}
              aria-label={t('Предыдущая работа', 'Previous project', 'Лоиҳаи пешина')}
              onClick={() => move(-1)}
            >
              <Icon name="left" />
            </button>
            <button
              disabled={index === projects.length - 1}
              aria-label={t('Следующая работа', 'Next project', 'Лоиҳаи навбатӣ')}
              onClick={() => move(1)}
            >
              <Icon name="right" />
            </button>
          </div>
        </div>
        <div
          className="a-track"
          ref={gallery}
          tabIndex={0}
          role="region"
          aria-label={nav[0][1]}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
              e.preventDefault();
              move(e.key === 'ArrowRight' ? 1 : -1);
            }
          }}
        >
          {projects.map((p, i) => {
            const shot = capture(p.id);
            const live =
              cases.find((c) => c.slug === p.id + '-shop' || c.slug === p.id + '-store')?.liveUrl || p.link;
            const open = () => {
              setPreview(i);
              setShow(true);
            };
            return (
              <article id={'case-' + p.id} className="a-showcase" key={p.id} style={{ backgroundColor: p.color }}>
                <button
                  className="a-devices"
                  aria-label={t('Рассмотреть проект', 'Preview', 'Дидан')}
                  onClick={open}
                >
                  <motion.div
                    className="a-laptop"
                    initial={{ x: 12, rotateY: 3, scale: 0.94 }}
                    whileInView={{ x: 0, rotateY: -5, scale: 1 }}
                    transition={{ duration: reduced ? 0 : 0.85, ease: [0.22, 1, 0.36, 1] }}
                    viewport={{ once: true }}
                  >
                    <div>
                      <img alt={p.title} loading="lazy" src={shot + '-desktop.webp'} />
                    </div>
                  </motion.div>
                  <motion.div
                    className="a-phone"
                    initial={{ y: 24 }}
                    whileInView={{ y: 0 }}
                    transition={{ duration: reduced ? 0 : 0.85, ease: [0.22, 1, 0.36, 1] }}
                    viewport={{ once: true }}
                  >
                    <img alt="" src={shot + '-phone.webp'} loading="lazy" />
                  </motion.div>
                </button>
                <div className="a-info">
                  <span>{p.kind}</span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                  <button className="a-pill dark" onClick={() => go(p.title)}>
                    {t('Хочу похожий сайт', 'Request a similar site', 'Чунин сайт мехоҳам')}
                    <Icon name="arrow" />
                  </button>
                  <div>
                    <button onClick={open}>{t('Рассмотреть', 'Preview', 'Дидан')}</button>
                    {live && (
                      <a href={live} target="_blank" rel="noreferrer">
                        {t('Открыть сайт', 'Visit site', 'Кушодан')} ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <section id="services" className="a-wrap a-service">
        <div>
          <h2>{nav[1][1]}</h2>
          <a href={localePath(locale, '/prices')}>
            {t('Все цены', 'All services and prices', 'Ҳамаи нархҳо')} <Icon name="arrow" />
          </a>
        </div>
        <div>
          {services.map(([title, desc, slug], i) => (
            <div key={slug}>
              <button onClick={() => setService(i === service ? -1 : i)} aria-expanded={i === service}>
                {title}
                <Icon name={service === i ? 'minus' : 'plus'} />
              </button>
              {service === i && (
                <div className="a-detail">
                  <p>{desc}</p>
                  <a href={localePath(locale, '/services/' + slug)}>
                    {t('Подробнее', 'Learn more', 'Муфассал')} ↗
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
      <QuickRequest copy={briefCopy} lang={lang} reference={reference} clear={() => rememberProject('')} />
      <section id="about" className="a-about a-wrap">
        <div className="a-pics">
          <img loading="lazy" src="/me/blue-street.webp" alt="Alisher" />
          <img loading="lazy" src="/me/records.webp" alt="" />
        </div>
        <div>
          <span>{nav[3][1]}</span>
          <h2>{t('Я Алишер', 'I’m Alisher', 'Ман Алишерам')}</h2>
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
          <div className="a-stat">
            <strong>{PROJECTS}</strong>
            {t('проектов', 'projects', 'лоиҳа')}
          </div>
        </div>
      </section>
      {reviews.length > 0 && (
        <section className="a-wrap a-voices">
          <div className="a-row">
            <h3>{t('Отзывы клиентов', 'Client notes', 'Андешаҳои мизоҷон')}</h3>
            <div className="a-arrows">
              <button aria-label="←" onClick={() => setReview((review + reviews.length - 1) % reviews.length)}>
                <Icon name="left" />
              </button>
              <button aria-label="→" onClick={() => setReview((review + 1) % reviews.length)}>
                <Icon name="right" />
              </button>
            </div>
          </div>
          <blockquote>«{reviews[review].text}»</blockquote>
          <p>{[reviews[review].name, reviews[review].company].filter(Boolean).join(' · ')}</p>
        </section>
      )}
      <section className="a-end">
        <div className="a-wrap">
          <h2>{t('Начнём с наброска?', 'Start with a sketch?', 'Аз тарҳи аввал сар кунем?')}</h2>
          <p>
            {t(
              'После разговора за 2–3 дня бесплатно покажу первый вариант. Если он вам понравится, внесёте 50% и начнём разработку.',
              'I’ll send a free first draft in 2–3 days after we talk. If you like it, a 50% deposit starts development.',
              'Пас аз суҳбат дар 2–3 рӯз тарҳи аввалро ройгон нишон медиҳам. Агар писанд омад, бо 50% пешпардохт корро оғоз мекунем.',
            )}
          </p>
          <button onClick={() => go('')} className="a-pill primary">
            {t('Получить набросок', 'Request a draft', 'Дархости тарҳ')} <Icon name="arrow" />
          </button>
          <div className="a-social">
            <a href={tg}>Telegram ↗</a>
            <a href={'https://wa.me/' + contact.whatsapp}>WhatsApp ↗</a>
            <a href={ig}>Instagram ↗</a>
          </div>
          <nav className="a-subnav">
            {[
              ['work', t('Все работы', 'All work', 'Лоиҳаҳо')],
              ['reviews', t('Отзывы', 'Reviews', 'Андешаҳо')],
              ['services', nav[1][1]],
              ['contacts', t('Контакты', 'Contact', 'Тамос')],
            ].map(([id, caption]) => (
              <a key={id} href={localePath(locale, '/' + id)}>
                {caption}
              </a>
            ))}
          </nav>
        </div>
      </section>
      {show && (
        <Modal close={() => setShow(false)} label={p.title}>
          <div className="a-view">
            <picture>
              <source media="(max-width:600px)" srcSet={shot + '-phone.webp'} />
              <img src={shot + '-desktop.webp'} alt={p.title} />
            </picture>
          </div>
        </Modal>
      )}
    </div>
  );
}

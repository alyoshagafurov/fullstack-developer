'use client';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  animate,
  useAnimationFrame,
  useInView,
  useMotionValueEvent,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
  type MotionValue,
} from 'motion/react';
import { Logo } from '@/components/ui/Logo';
import { Voices, type Voice } from '@/components/home/Voices';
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
const ease = [0.22, 1, 0.36, 1] as const;
const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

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
/** A four-point spark, drawn, for the ribbons. */
function Spark() {
  return (
    <svg className="spark" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 0c.9 6.6 4.4 10.4 12 12-7.6 1.6-11.1 5.4-12 12-.9-6.6-4.4-10.4-12-12C7.6 10.4 11.1 6.6 12 0Z" />
    </svg>
  );
}

/*
 * The headline. Every line is set to the full width of the page, the way a
 * poster is. Words between asterisks are black, the rest hairline; near the
 * cursor the weights trade places, so the type breathes under the hand.
 */
const LIGHT = 220,
  HEAVY = 860;
function Poster({ lines, label, still }: { lines: string[]; label: string; still: boolean }) {
  const box = useRef<HTMLHeadingElement>(null);

  // fit each line to the width, measured with every letter at its heaviest so
  // no weight change can ever push a line past the edge
  useIsoLayout(() => {
    const h = box.current;
    if (!h) return;
    const fit = () => {
      h.classList.add('measure');
      const rows = [...h.querySelectorAll<HTMLElement>('.p-row')];
      const width = h.clientWidth;
      const sizes = rows.map((r) => {
        r.style.fontSize = '100px';
        return (width / r.scrollWidth) * 100;
      });
      // a short line may not tower over the rest
      const least = Math.min(...sizes);
      sizes.forEach((v, i) => (sizes[i] = Math.min(v, least * (width < 700 ? 1.6 : 1.3))));
      // the lines together may take at most this share of the screen
      const room = Math.max(window.innerHeight * (width < 700 ? 0.58 : 0.56), 260);
      const total = sizes.reduce((a, b) => a + b * 0.86, 0);
      const k = Math.min(1, room / total);
      rows.forEach((r, i) => (r.style.fontSize = `${Math.floor(sizes[i] * k * 0.995)}px`));
      h.classList.remove('measure');
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(h);
    return () => ro.disconnect();
  }, [lines.join('|')]);

  // the weights follow the pointer
  useEffect(() => {
    const h = box.current;
    if (!h || still || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const letters = [...h.querySelectorAll<HTMLElement>('.p-l')];
    let frame = 0,
      px = -1e4,
      py = -1e4;
    const paint = () => {
      frame = 0;
      for (const l of letters) {
        const r = l.getBoundingClientRect();
        const d = Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py);
        const near = Math.max(0, 1 - d / 260);
        const base = l.dataset.k ? HEAVY : LIGHT;
        const w = base + ((l.dataset.k ? LIGHT : HEAVY) - base) * near * near;
        l.style.fontVariationSettings = `'wght' ${Math.round(w)}`;
      }
    };
    const move = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const leave = () => {
      px = py = -1e4;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(frame);
    };
  }, [still, lines.join('|')]);

  let n = 0;
  return (
    <h1 ref={box} className="p-title" aria-label={label}>
      {lines.map((line, i) => (
        <span key={i} className="p-row" aria-hidden>
          {line.split(/(\*[^*]+\*)/).map((part, j) => {
            const key = part.startsWith('*');
            const text = key ? part.slice(1, -1) : part;
            return [...text].map((ch, c) => {
              const d = n++;
              if (ch === ' ') return <span key={`${j}-${c}`}> </span>;
              const end = ch === '.' && i === lines.length - 1;
              return (
                <span
                  key={`${j}-${c}`}
                  className={'p-l' + (end ? ' dot' : '')}
                  data-k={key ? 1 : undefined}
                  style={{
                    fontVariationSettings: `'wght' ${key ? HEAVY : LIGHT}`,
                    animationDelay: `${0.1 + d * 0.022}s`,
                  }}
                >
                  {ch}
                </span>
              );
            });
          })}
        </span>
      ))}
    </h1>
  );
}

/** Two ribbons that cross: the facts on the accent, the directions on graphite. Both lean into the scroll. */
function Ribbon({ items, speed, tone, flow }: { items: string[]; speed: number; tone: 'hot' | 'dim'; flow: MotionValue<number> }) {
  const x = useMotionValue(0);
  const track = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useAnimationFrame((_, delta) => {
    if (reduced || !track.current) return;
    const half = track.current.scrollWidth / 2;
    const move = speed * (delta / 1000) * (1 + Math.min(Math.abs(flow.get()), 5));
    x.set(wrap(-half, 0, x.get() - move));
  });
  const row = items.flatMap((item, i) => [<span key={'t' + i}>{item}</span>, <Spark key={'s' + i} />]);
  return (
    <div className={'r-band ' + tone} aria-hidden>
      <motion.div ref={track} className="r-track" style={{ x }}>
        <div>{row}</div>
        <div>{row}</div>
      </motion.div>
    </div>
  );
}

/**
 * The works, side by side.
 *
 * On a wide screen with motion allowed, the section is as tall as the row is
 * wide and its inside stays on screen, so scrolling down slides the row left.
 * On a phone, or with reduced motion, it is a plain row to swipe, snapping
 * card by card. Either way the counter, the bar and the two arrows say where
 * you are and move you one card at a time.
 */
function Rail({
  count,
  pinned,
  head,
  children,
  t,
  onPointerMove,
}: {
  count: number;
  pinned: boolean;
  head: ReactNode;
  children: ReactNode;
  t: (r: string, e: string, g: string) => string;
  onPointerMove: (e: React.PointerEvent) => void;
}) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);
  const [at, setAt] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, (p) => -p * travel);
  const bar = useTransform(scrollYProgress, (p) => p);
  const [free, setFree] = useState(0);

  useIsoLayout(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setTravel(Math.max(0, el.scrollWidth - el.clientWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [pinned]);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    if (pinned) setAt(Math.round(p * (count - 1)));
  });

  function go(step: number) {
    const next = Math.min(count - 1, Math.max(0, at + step));
    if (pinned) {
      const el = section.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + (next / (count - 1)) * (el.offsetHeight - window.innerHeight), behavior: 'smooth' });
    } else {
      const el = track.current;
      const card = el?.children[next] as HTMLElement | undefined;
      if (el && card) {
        const shift = card.getBoundingClientRect().left - el.getBoundingClientRect().left - parseFloat(getComputedStyle(el).paddingLeft);
        el.scrollBy({ left: shift, behavior: 'smooth' });
      }
    }
    setAt(next);
  }

  return (
    <section
      id="work"
      ref={section}
      className={'h-sec' + (pinned ? ' pinned' : ' free')}
      aria-label={t('Работы', 'Work', 'Корҳо')}
      style={pinned && travel ? { height: `calc(100svh + ${travel}px)` } : undefined}
      onPointerMove={onPointerMove}
    >
      <div className="h-pin">
        <div className="s-wrap h-head">
          {head}
          <div className="h-nav">
            <span className="h-count">
              <b>{String(at + 1).padStart(2, '0')}</b> / {String(count).padStart(2, '0')}
            </span>
            <button type="button" onClick={() => go(-1)} disabled={at === 0} aria-label={t('Назад', 'Previous', 'Пеш')}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden style={{ transform: 'scaleX(-1)' }}>
                <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button type="button" onClick={() => go(1)} disabled={at === count - 1} aria-label={t('Дальше', 'Next', 'Баъдӣ')}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
                <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
        <motion.div
          ref={track}
          className="h-track"
          style={pinned ? { x } : undefined}
          onScroll={
            pinned
              ? undefined
              : (e) => {
                  const el = e.currentTarget;
                  const p = el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth);
                  setFree(p);
                  setAt(Math.round(p * (count - 1)));
                }
          }
        >
          {children}
        </motion.div>
        <div className="s-wrap h-bar" aria-hidden>
          <motion.i style={{ scaleX: pinned ? bar : free }} />
        </div>
      </div>
    </section>
  );
}

/** The cover of one project: the owner's own image, or a laptop and a phone with real screens. */
function Cover({ work, title }: { work: Work; title: string }) {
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
    <div className="c-devices">
      <div className="c-laptop">
        <img src={`/cases/top/${work.id}-desktop.webp`} alt={title} width={1200} height={750} loading="lazy" />
      </div>
      <div className="c-phone">
        <img src={`/cases/top/${work.id}-phone.webp`} alt="" width={420} height={880} loading="lazy" />
      </div>
    </div>
  );
}

type Props = {
  locale: Locale;
  fonts: string;
  works: Work[];
  reviews: Voice[];
};
/** A number that counts up once it scrolls into view; the final value is in the HTML from the start. */
function Count({ to, still }: { to: number; still: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  useEffect(() => {
    const el = ref.current;
    if (!seen || still || !el) return;
    const run = animate(0, to, { duration: 1.6, ease, onUpdate: (v) => (el.textContent = String(Math.round(v))) });
    return () => run.stop();
  }, [seen, still, to]);
  return <span ref={ref}>{to}</span>;
}

type Need = { id: string; name: string; price: string; note: string };

/** «What do you need?»: four big rows; the open one shows its price and the way to the form. */
function Needs({ items, start, cta }: { items: Need[]; start: string; cta: string }) {
  const [open, setOpen] = useState(items[0].id);
  return (
    <ul className="q-list">
      {items.map((n) => {
        const on = open === n.id;
        return (
          <li key={n.id} className={on ? 'on' : undefined}>
            <button
              type="button"
              aria-expanded={on}
              aria-controls={'need-' + n.id}
              onClick={() => setOpen(n.id)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(n.id)}
            >
              <span className="q-name">{n.name}</span>
              <span className="q-price">{n.price}</span>
            </button>
            <div className="q-more" id={'need-' + n.id}>
              <div>
                <p>{n.note}</p>
                <a className="q-cta" href={start} tabIndex={on ? 0 : -1}>
                  {cta}
                  <Arrow />
                </a>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function Studio({ locale, fonts, works, reviews }: Props) {
  const [lang, setLang] = useState<Lang>(locale);
  const t = (r: string, e: string, g: string) => (lang === 'ru' ? r : lang === 'tg' ? g : e);
  const [menu, setMenu] = useState(false),
    [languages, setLanguages] = useState(false),
    [stuck, setStuck] = useState(false),
    [label, setLabel] = useState<string | null>(null),
    [narrow, setNarrow] = useState(false);
  const reduced = !!useReducedMotion();
  const cx = useSpring(0, { stiffness: 500, damping: 40, mass: 0.4 }),
    cy = useSpring(0, { stiffness: 500, damping: 40, mass: 0.4 });
  const { scrollY } = useScroll();
  const flow = useTransform(useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 }), (v) => v / 600);

  useEffect(() => {
    const check = () => setStuck(window.scrollY > 40);
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenu(false);
        setLanguages(false);
      }
    };
    if (new URLSearchParams(location.search).get('ui') === 'tg') setLang('tg');
    const phone = matchMedia('(max-width: 700px)');
    const size = () => setNarrow(phone.matches);
    size();
    phone.addEventListener('change', size);
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('keydown', key);
      phone.removeEventListener('change', size);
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
  // three long lines on a wide screen, five short ones on a phone
  const lines = narrow
    ? lang === 'ru'
      ? ['Делаю *сайты*,', '*магазины*', 'и *боты*, которые', '*работают*', 'на вас.']
      : lang === 'tg'
        ? ['Месозам', '*сомонаҳо*,', '*мағозаҳо* ва *ботҳо*,', 'ки барои шумо', '*кор* мекунанд.']
        : ['I build', '*websites*,', '*stores* and *bots*', 'that *work*', 'for you.']
    : lang === 'ru'
      ? ['Делаю *сайты*, *магазины*', 'и *боты*, которые', '*работают* на вас.']
      : lang === 'tg'
        ? ['Месозам *сомонаҳо*, *мағозаҳо*', 'ва *ботҳо*, ки барои', 'шумо *кор* мекунанд.']
        : ['I build *websites*, *stores*', 'and *bots* that', '*work* for you.'];
  const kinds: Record<string, [string, string]> = {
    autoshine: ['AutoShine', t('Магазин автокосметики', 'Car care store', 'Мағозаи автокосметика')],
    arusdomod: ['ArusDomod', t('Свадебные наряды', 'Bridal wear', 'Либосҳои арӯсӣ')],
    mimi: ['mimi', t('Сайт маркетингового агентства', 'Marketing agency website', 'Сомонаи агентии маркетинг')],
    forma: ['FORMA', t('Мебельный магазин', 'Furniture store', 'Мағозаи мебел')],
  };
  const facts = [
    `${PROJECTS} ${t('проектов', 'projects', 'лоиҳа')}`,
    t('Душанбе и за рубежом', 'Dushanbe and abroad', 'Душанбе ва хориҷа'),
    t('3 языка', '3 languages', '3 забон'),
    t('Черновик за 2–3 дня бесплатно', 'Free draft in 2–3 days', 'Тарҳ дар 2–3 рӯз ройгон'),
    t('Предоплата 50% — если понравилось', '50% upfront — only if you like it', '50% пешпардохт — агар писанд ояд'),
  ];
  const directions = [
    t('Сайты', 'Websites', 'Сомонаҳо'),
    t('Интернет-магазины', 'Online stores', 'Мағозаҳои онлайн'),
    t('Telegram-боты', 'Telegram bots', 'Ботҳои Telegram'),
    'Mini Apps',
    t('Приложения и CRM', 'Apps and CRM', 'Барномаҳо ва CRM'),
  ];
  const numbers: [ReactNode, string][] = [
    [<><Count to={parseInt(PROJECTS)} still={reduced} />+</>, t('проектов сделано', 'projects done', 'лоиҳа анҷом шуд')],
    [<Count to={3} still={reduced} />, t('языка: русский, таджикский, английский', 'languages: Russian, Tajik, English', 'забон: русӣ, тоҷикӣ, англисӣ')],
    ['2–3', t('дня до бесплатного черновика', 'days to a free draft', 'рӯз то тарҳи ройгон')],
    [<><Count to={50} still={reduced} />%</>, t('предоплата — только если черновик понравился', 'upfront — only if you like the draft', 'пешпардохт — танҳо агар тарҳ писанд ояд')],
  ];
  const draft = t('Черновик за 2–3 дня — бесплатно.', 'A draft in 2–3 days, free.', 'Тарҳ дар 2–3 рӯз — ройгон.');
  const needs: Need[] = [
    { id: 'site', name: t('Сайт', 'Website', 'Сомона'), price: t('от $320', 'from $320', 'аз $320'), note: draft },
    { id: 'store', name: t('Магазин', 'Store', 'Мағоза'), price: t('от $540', 'from $540', 'аз $540'), note: draft },
    { id: 'bot', name: t('Бот', 'Bot', 'Бот'), price: t('от $160', 'from $160', 'аз $160'), note: draft },
    // TODO: the owner has not set a CRM price yet; put it here when he does
    {
      id: 'crm',
      name: 'CRM',
      price: t('по задаче', 'on request', 'аз рӯи вазифа'),
      note: t('Цену назову, когда разберём задачу.', 'I name the price once we go through the task.', 'Нархро баъди баррасии вазифа мегӯям.'),
    },
  ];
  const faq = [
    [
      t('Сколько стоит?', 'How much does it cost?', 'Чанд пул меистад?'),
      t(
        'Сайт — от $320, интернет-магазин — от $540, Telegram-бот — от $160. Точную цену называю, когда разберём задачу.',
        'A website from $320, an online store from $540, a Telegram bot from $160. I name the exact price once we go through the task.',
        'Сомона — аз $320, мағозаи онлайн — аз $540, боти Telegram — аз $160. Нархи аниқро баъди баррасии вазифа мегӯям.',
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
        initial: { opacity: 0, y: 32 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: '0px 0px -10% 0px' },
        transition: { duration: 0.9, ease },
      };

  return (
    <div
      className={'aly26 ' + fonts}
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
            <a className="s-btn" href={start} aria-label={discuss}>
              <span className="long">{discuss}</span>
              <span className="short" aria-hidden>
                {t('Обсудить', 'Let’s talk', 'Муҳокима')}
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
          <div className="s-wrap p-stage">
            <Poster lines={lines} label={lines.join(' ').replace(/\*/g, '')} still={reduced} />
            <div className="p-foot">
              <a href="#about" className="p-who">
                <span className="a-avatar">
                  <img alt="" src="/me/blue-street.webp" width={44} height={44} />
                </span>
                <span>
                  <b>{t('Алишер Гафуров', 'Alisher Gafurov', 'Алишер Ғафуров')}</b>
                  {t('Открыт для проектов · Душанбе', 'Available for projects · Dushanbe', 'Лоиҳа қабул мекунам · Душанбе')}
                </span>
              </a>
              <a className="p-cta" href={start}>
                <span>{discuss}</span>
                <i>
                  <Arrow />
                </i>
              </a>
            </div>
          </div>
        </section>

        <div className="r-cross">
          <Ribbon items={directions} speed={-40} tone="dim" flow={flow} />
          <Ribbon items={facts} speed={60} tone="hot" flow={flow} />
          <p className="sr-only">{facts.join('. ')}</p>
        </div>

        <Rail
          count={works.length + 1}
          pinned={!narrow && !reduced}
          t={t}
          onPointerMove={(e) => {
            cx.set(e.clientX);
            cy.set(e.clientY);
          }}
          head={
            <h2>
              {t('Работы', 'Work', 'Корҳо')}
              <sup>{works.length}</sup>
            </h2>
          }
        >
          {works.map((w, i) => {
            const [title, kind] = kinds[w.id];
            const href = w.href && !w.external ? localePath(locale, w.href) : (w.href ?? undefined);
            const cursor = w.external ? t('Открыть сайт', 'Open site', 'Кушодан') : t('Смотреть', 'View', 'Дидан');
            return (
              <article key={w.id} className="h-card">
                <a
                  href={href}
                  {...(w.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                  className="c-card"
                  onPointerEnter={(e) => {
                    cx.jump(e.clientX);
                    cy.jump(e.clientY);
                    setLabel(cursor);
                  }}
                  onPointerLeave={() => setLabel(null)}
                >
                  <div className="c-text">
                    <div>
                      <span className="h-num">{String(i + 1).padStart(2, '0')}</span>
                      <h3>{title}</h3>
                      <p>
                        {kind}
                        {w.concept ? <em>{t('концепт', 'concept', 'консепт')}</em> : w.year && <span> · {w.year}</span>}
                      </p>
                    </div>
                    <span className="c-go">
                      {cursor}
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
          <article className="h-card h-end">
            <a href={localePath(locale, '/work')}>
              <span>{t('Все работы', 'All work', 'Ҳамаи корҳо')}</span>
              <i>
                <Arrow />
              </i>
              <small>{t('Кейсы, задачи и результаты', 'Cases, tasks and results', 'Лоиҳаҳо, вазифаҳо ва натиҷаҳо')}</small>
            </a>
          </article>
        </Rail>
        <motion.div
          className="w-cursor"
          aria-hidden
          style={{ x: cx, y: cy }}
          animate={{ scale: label ? 1 : 0, opacity: label ? 1 : 0 }}
          transition={{ duration: 0.3, ease }}
        >
          <span>{label}</span>
        </motion.div>


        <section className="n-sec" aria-label={t('Цифры', 'Numbers', 'Рақамҳо')}>
          <div className="s-wrap n-grid">
            {numbers.map(([value, caption], i) => (
              <motion.div key={i} className="n-item" {...rise} transition={{ duration: 0.9, ease, delay: i * 0.08 }}>
                <b>{value}</b>
                <span>{caption}</span>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="s-wrap q-sec" aria-labelledby="need-title">
          <motion.div className="q-head" {...rise}>
            <h2 id="need-title">{t('Что вам нужно?', 'What do you need?', 'Ба шумо чӣ лозим?')}</h2>
            <p>{t('Цены — стартовые. Наведите или нажмите.', 'Starting prices. Hover or tap.', 'Нархҳои ибтидоӣ. Пахш кунед.')}</p>
          </motion.div>
          <Needs items={needs} start={start} cta={discuss} />
        </section>

        <section id="about" className="a-sec">
          <div className="s-wrap a-grid">
            <motion.figure className="a-big" {...rise}>
              <img
                src="/me/laptop.webp"
                alt={t('Алишер за работой в кафе', 'Alisher working in a café', 'Алишер ҳангоми кор дар қаҳвахона')}
                width={1125}
                height={2000}
                loading="lazy"
              />
            </motion.figure>
            <div className="a-text">
              <motion.p className="a-name" {...rise}>
                {t('Алишер Гафуров', 'Alisher Gafurov', 'Алишер Ғафуров')}
              </motion.p>
              <motion.p className="a-line" {...rise}>
                {t(
                  'Живу в Душанбе. Мне нравится самому пройти весь путь — от идеи за кофе до готового сайта.',
                  'Based in Dushanbe. I like going the whole way myself — from an idea over coffee to the finished site.',
                  'Дар Душанбе зиндагӣ мекунам. Ба ман маъқул аст, ки тамоми роҳро худам тай кунам — аз ғоя сари қаҳва то сомонаи тайёр.',
                )}
              </motion.p>
              <motion.figure className="a-small" {...rise}>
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

        <section id="contact" className="z-sec" aria-labelledby="contact-title">
          <div className="s-wrap">
            <h2 id="contact-title" className="z-title">
              <span>{t('Есть', 'Got a', 'Лоиҳа')}</span>
              <span>{t('проект?', 'project?', 'доред?')}</span>
            </h2>
            <div className="z-foot">
              <a className="z-cta" href={start}>
                <span>{discuss}</span>
                <i>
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

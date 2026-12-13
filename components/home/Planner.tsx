'use client';
import { useState, useEffect, type CSSProperties } from 'react';
import { site } from '@/lib/content/site';
export type Lang = 'ru' | 'tg' | 'en';
const products = ['ecommerce', 'sites', 'landing'] as const;
const extras = ['telegram-bots', 'automation', 'telegram-mini-apps', 'crm', 'ios', 'android'];
const photos = [
  '/cases/sofa.webp',
  '/cases/sofa-ivory.webp',
  '/cases/sofa-clay.webp',
  '/cases/sofa-graphite.webp',
];
const palette = ['#bcc2a4', '#ddc09e', '#d78e75', '#9aaec9'];
export type Plan = {
  goal: 'sell' | 'book' | 'show';
  type: (typeof products)[number];
  brand: string;
  color: number;
  style: number;
  options: string[];
  logo: string;
  photo: string;
};
const initial: Plan = {
  goal: 'sell',
  type: 'ecommerce',
  brand: '',
  color: 0,
  style: 0,
  options: [],
  logo: '',
  photo: '',
};
const key = 'aly-plan-v1';
function parsePlan(raw: string): Plan {
  const q = new URLSearchParams(raw);
  const pick = (k: string, max: number) => Math.max(0, Math.min(max, parseInt(q.get(k) || '0') || 0));
  const media = (k: string) => {
    const url = q.get(k) || '';
    return /^data:image\/(?:webp|png);base64,[a-zA-Z0-9+/=]+$/.test(url) && url.length < 500000 ? url : '';
  };
  const type = products.find((s) => s === q.get('type')) || initial.type;
  const goal = q.get('goal');
  return {
    type,
    goal:
      type === 'ecommerce' || (type === 'sites' && goal === 'sell')
        ? 'sell'
        : goal === 'book' || (type === 'sites' && !goal)
          ? 'book'
          : 'show',
    brand: (q.get('brand') || '').slice(0, 30),
    color: pick('color', 3),
    style: pick('style', 2),
    options: extras.filter((s) => q.get('options')?.split(',').includes(s)),
    logo: media('logo'),
    photo: media('photo'),
  };
}
function encode(p: Plan) {
  return new URLSearchParams({
    ...p,
    color: String(p.color),
    style: String(p.style),
    options: p.options.join(','),
  }).toString();
}
async function thumbnail(file: File, width: number) {
  const img = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, width / Math.max(img.width, img.height));
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return canvas.toDataURL('image/webp', 0.78);
}
export function Planner({
  lang,
  rates,
  preset,
}: {
  lang: Lang;
  rates: Record<string, number>;
  preset: { type: Plan['type']; project: string } | null;
}) {
  const t = (r: string, e: string, g: string) => (lang === 'ru' ? r : lang === 'en' ? e : g);
  const [origin, setOrigin] = useState('');
  const [plan, set] = useState(initial),
    [saved, message] = useState(''),
    [desktop, wide] = useState(false),
    [owner, view] = useState(false),
    [order, send] = useState(''),
    [fallback, copy] = useState('');
  const { goal, type, brand, color, style, options, logo, photo } = plan;
  const goals = [
    {
      id: 'sell',
      name: t('Продавать товары', 'Sell products', 'Фурӯши мол'),
      note: t('Одежда, мебель, косметика', 'Clothing, furniture, cosmetics', 'Либос, мебел, косметика'),
      icon: 'M5 7h14l1 14H4L5 7ZM9 9V6a3 3 0 0 1 6 0v3',
    },
    {
      id: 'book',
      name: t('Записывать клиентов', 'Take bookings', 'Сабти мизоҷон'),
      note: t('Салон, клиника, консультации', 'Salon, clinic, consultations', 'Салон, клиника, машварат'),
      icon: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4M9 15l2 2 4-4',
    },
    {
      id: 'show',
      name: t('Показать свои работы', 'Show my work', 'Намоиши корҳо'),
      note: t('Портфолио, услуги, цены', 'Portfolio, services, prices', 'Корҳо, хизматҳо, нархҳо'),
      icon: 'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM3 9h18M10 9v11',
    },
  ] as const;
  const goalName = goals.find((g) => g.id === goal)!.name;
  const routes = {
    sell: [
      [
        'sites',
        t('Написать продавцу', 'Message the seller', 'Ба фурӯшанда навиштан'),
        t(
          'Покупатель выбирает товар в каталоге и уточняет детали заказа в чате.',
          'Visitors choose a product in the catalogue and confirm details in chat.',
          'Харидор молро аз феҳрист интихоб карда, дар чат суҳбат мекунад.',
        ),
      ],
      [
        'ecommerce',
        t('Оформить заказ на сайте', 'Order on the site', 'Фармоиш дар сомона'),
        t(
          'Покупатель складывает товары в корзину и оставляет данные для доставки.',
          'Shoppers add items to a cart and enter their delivery details.',
          'Харидор молро ба сабад мегузорад ва суроғаи худро менависад.',
        ),
      ],
    ],
    book: [
      [
        'landing',
        t('Оставить свой номер', 'Request a call', 'Рақамро мондан'),
        t(
          'Клиент смотрит услуги и цены. Вы перезваниваете и договариваетесь о времени.',
          'Clients check services and prices. You call back to set the time.',
          'Мизоҷ хизмату нархҳоро мебинад. Шумо занг зада, вақтро таъин мекунед.',
        ),
      ],
      [
        'sites',
        t('Выбрать время онлайн', 'Choose a time online', 'Интихоби вақти қабул'),
        t(
          'Клиент выбирает услугу и удобное время. Вам приходит заявка на подтверждение.',
          'Clients choose a service and time. You receive a request to confirm.',
          'Мизоҷ хизмату вақтро интихоб мекунад. Шумо дархостро тасдиқ мекунед.',
        ),
      ],
    ],
    show: [
      [
        'landing',
        t('Знакомство на одной странице', 'A single page', 'Як саҳифа'),
        t(
          'Лучшие работы, цены и кнопка связи на одной странице. Подойдёт для ссылки в Instagram.',
          'Selected work, prices and a contact button on one page for your Instagram bio.',
          'Корҳо, нархҳо ва тугмаи тамос дар як саҳифа барои Instagram.',
        ),
      ],
      [
        'sites',
        t('Отдельные разделы', 'Multiple pages', 'Бахшҳои алоҳида'),
        t(
          'Для каждой услуги — отдельная страница с примерами работ, ценами и формой заявки.',
          'Each service gets a page with work samples, pricing and an enquiry form.',
          'Ҳар хизмат саҳифаи худро бо намунаҳо, нарх ва шакли дархост дорад.',
        ),
      ],
    ],
  } as const;
  const paths = routes[goal];
  const selected = paths.find((c) => c[0] === type)!;
  const [step, setStep] = useState(0);
  const [example, setExample] = useState('');
  function changeStep(next: number) {
    setStep(next);
    requestAnimationFrame(() => {
      const heading = document.querySelector<HTMLElement>('#builder h2');
      heading?.focus({ preventScroll: true });
      document.getElementById('builder')?.scrollIntoView({ block: 'start' });
    });
  }

  useEffect(() => {
    setOrigin(location.origin + location.pathname + location.search);
    function restore(event?: HashChangeEvent) {
      try {
        const shared = location.hash.startsWith('#builder?');
        if (event && !shared) return;
        const raw = shared ? location.hash.slice(9) : localStorage.getItem(key);
        if (raw) {
          set(parsePlan(raw));
          setStep(2);
          setExample('');
          message('');
          copy('');
          send('');
          view(false);
        }
        if (shared) requestAnimationFrame(() => document.getElementById('builder')?.scrollIntoView());
      } catch {}
    }
    restore();
    window.addEventListener('hashchange', restore);
    return () => window.removeEventListener('hashchange', restore);
  }, []);
  function update(p: Partial<Plan>) {
    set((old) => ({ ...old, ...p }));
    message('');
    copy('');
    send('');
    view(false);
  }
  useEffect(() => {
    if (preset) {
      setExample(preset.project);
      setStep(2);
      update({
        goal: preset.type === 'ecommerce' ? 'sell' : 'show',
        type: preset.type,
        options: [],

        color: preset.project === 'forma' ? 0 : 3,
        style: preset.project === 'mimi' ? 2 : preset.project === 'arusdomod' ? 1 : 0,
      });
    }
  }, [preset]);
  const names: Record<string, string> = {
    ecommerce: t('Интернет-магазин', 'Shop', 'Мағоза'),
    sites:
      goal === 'sell'
        ? t('Сайт-каталог', 'Product catalogue', 'Феҳристи мол')
        : goal === 'book'
          ? t('Сайт с записью', 'Booking website', 'Сомона барои сабт')
          : t('Сайт компании', 'Business website', 'Сомонаи ширкат'),
    landing: t('Одностраничный сайт', 'Landing page', 'Як саҳифа'),
    'telegram-bots': t('Telegram-бот', 'Telegram bot', 'Боти Telegram'),
    automation: t('Автоматизация', 'Automation', 'Автоматикунонӣ'),
    'telegram-mini-apps': 'Telegram Mini App',
    crm: t('Учёт клиентов (CRM)', 'Client CRM', 'Сабти мизоҷон (CRM)'),
    ios: t('Приложение iOS', 'iOS app', 'Барномаи iOS'),
    android: t('Приложение Android', 'Android app', 'Барномаи Android'),
  };
  const features: Record<string, string> = {
    'telegram-bots': t('Принимать заявки в Telegram', 'Receive requests in Telegram', 'Дархостҳо дар Telegram'),
    crm: t('Вести историю клиентов', 'Keep client records', 'Сабти таърихи мизоҷон'),
    automation: t('Автоматизировать задачи', 'Automate tasks', 'Худкор кардани вазифаҳо'),
    'telegram-mini-apps': t(
      'Открывать сервис в Telegram',
      'Run a mini app in Telegram',
      'Минибарнома дар Telegram',
    ),
  };
  const list = [type, ...options];
  const total = list.every((k) => rates[k]) ? list.reduce((a, k) => a + rates[k], 0) : null;
  const money = (n: number) => n.toLocaleString('ru-RU') + ' ' + t('сомони', 'TJS', 'сомонӣ');
  const amount = total ? t('от ', 'from ', 'аз ') + money(total) : t('По запросу', 'On request', 'Бо дархост');
  const shop = goal === 'sell',
    service = goal === 'book' && type === 'sites';
  const demoName = brand.trim() || (shop ? 'forma' : service ? 'studio' : 'atelier');
  const labels = [
    t('Олива', 'Olive', 'Зайтунӣ'),
    t('Песок', 'Sand', 'Регӣ'),
    t('Терракота', 'Clay', 'Сафолӣ'),
    t('Графит', 'Graphite', 'Графит'),
  ];
  const [slot, setSlot] = useState('14:00');
  const item = shop
    ? photo
      ? t('Ваш товар', 'Your product', 'Моли шумо')
      : 'LIVI · ' + labels[color]
    : service
      ? t('Консультация', 'Consultation', 'Машварат')
      : goal === 'book'
        ? t('Обратный звонок', 'Call back', 'Занги ҷавобӣ')
        : t('Заявка на проект', 'Project enquiry', 'Дархости лоиҳа');
  const link = () => origin + '#builder?' + encode({ ...plan, photo: '', logo: '' });
  const brief = [
    t('Хочу обсудить проект', 'Let’s discuss a project', 'Лоиҳаро муҳокима кунем'),
    example,
    goalName,
    selected[1],
    brand,
    list.map((k) => names[k]).join(' + '),
    amount,
    origin ? link() : '',
  ]
    .filter(Boolean)
    .join('\n');
  async function share() {
    const url = link();
    try {
      await navigator.clipboard.writeText(url);
      message(t('Ссылка скопирована', 'Link copied', 'Пайванд нусхабардорӣ шуд'));
    } catch {
      copy(url);
    }
  }
  function save() {
    try {
      localStorage.setItem(key, encode(plan));
      message(t('Сохранено на устройстве', 'Saved on device', 'Дар дастгоҳ нигоҳ дошта шуд'));
    } catch {
      message(t('Не удалось сохранить', 'Unable to save', 'Нигоҳ дошта нашуд'));
    }
  }
  return (
    <section id="builder" className="a-plan">
      <div className="a-wrap">
        <div className="b-nav">
          {step > 0 && <button onClick={() => changeStep(step - 1)}>‹ {t('Назад', 'Back', 'Бозгашт')}</button>}
          <span>
            {step === 0
              ? t('Вопрос 1 из 2', 'Question 1 of 2', 'Саволи 1 аз 2')
              : step === 1
                ? t('Вопрос 2 из 2', 'Question 2 of 2', 'Саволи 2 аз 2')
                : t('Ваш расчёт', 'Your estimate', 'Ҳисоби шумо')}
          </span>
          {step === 2 && (
            <button
              onClick={() => {
                changeStep(0);
                if (location.hash.startsWith('#builder?')) history.replaceState(history.state, '', '#builder');
              }}
            >
              {t('Сначала', 'Restart', 'Аз аввал')}
            </button>
          )}
        </div>
        {step < 2 ? (
          <div className="b-quiz" key={step}>
            <h2 tabIndex={-1}>
              {step === 0
                ? t(
                    'Сколько будет стоить ваш сайт?',
                    'How much will your site cost?',
                    'Сомонаи шумо чанд пул мешавад?',
                  )
                : goal === 'sell'
                  ? t(
                      'Как покупатель сделает заказ?',
                      'How will shoppers order?',
                      'Харидор чӣ тавр фармоиш медиҳад?',
                    )
                  : goal === 'book'
                    ? t('Как клиент запишется?', 'How will clients book?', 'Мизоҷ чӣ тавр сабт мешавад?')
                    : t(
                        'Как показать ваши работы?',
                        'How should we show your work?',
                        'Корҳоятонро чӣ тавр нишон диҳем?',
                      )}
            </h2>
            <p>
              {step === 0
                ? t(
                    'Выберите главную задачу. За два шага подберём формат и посчитаем цену.',
                    'Pick your goal. Get a recommendation and price in two steps.',
                    'Мақсадро интихоб кунед. Дар ду қадам навъ ва нархро мефаҳмед.',
                  )
                : t(
                    'Выберите подходящий вариант. Цены указаны за базовую версию.',
                    'Choose a setup. Prices are for the base version.',
                    'Вариантро интихоб кунед. Нархҳо барои шакли асосӣ мебошанд.',
                  )}
            </p>
            <div className="b-choices">
              {step === 0
                ? goals.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => {
                        setExample('');
                        update({ goal: g.id, type: routes[g.id][0][0], options: [] });
                        changeStep(1);
                      }}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d={g.icon} />
                      </svg>
                      <strong>{g.name}</strong>
                      <span>{g.note}</span>
                      <i aria-hidden="true">›</i>
                    </button>
                  ))
                : paths.map(([k, name, note]) => (
                    <button
                      key={k}
                      onClick={() => {
                        if (type !== k) setExample('');
                        update({ type: k });
                        changeStep(2);
                      }}
                    >
                      <strong>{name}</strong>
                      <span>{note}</span>
                      <b>
                        {rates[k]
                          ? t('от ', 'from ', 'аз ') + money(rates[k])
                          : t('По запросу', 'On request', 'Бо дархост')}
                      </b>
                      <i aria-hidden="true">›</i>
                    </button>
                  ))}
            </div>
          </div>
        ) : (
          <>
            <div className="b-grid">
              <div className="b-demo" id="preview">
                <div className="b-switch">
                  {[t('Клиент', 'Customer', 'Мизоҷ'), t('Владелец', 'Owner', 'Соҳибкор')].map((s, i) => (
                    <button key={s} aria-pressed={owner === !!i} onClick={() => view(!!i)}>
                      {s}
                    </button>
                  ))}
                </div>
                <div className="b-stage" style={{ '--shade': palette[color] } as CSSProperties}>
                  <div className={'b-screen style' + style + (desktop ? ' wide' : '')}>
                    {owner ? (
                      <div className="b-admin" aria-live="polite">
                        <strong>{demoName}</strong>
                        <small>● {t('Панель владельца', 'Owner view', 'Панели соҳибкор')}</small>
                        <h4>
                          {t('Заявки', 'Enquiries', 'Дархостҳо')} · {order ? 1 : 0}
                        </h4>
                        {order ? (
                          <>
                            <div>
                              <b>№ 001</b>
                              <p>{order}</p>
                              {options.includes('telegram-bots') && (
                                <small>Telegram · {t('Новая заявка', 'New request', 'Дархости нав')}</small>
                              )}
                            </div>
                            <button
                              onClick={() => {
                                send('');
                                view(false);
                              }}
                            >
                              {t('Повторить', 'Try again', 'Аз нав')}
                            </button>
                          </>
                        ) : (
                          <>
                            <p>
                              {t(
                                'Сделайте пробный заказ на экране покупателя, и он появится здесь.',
                                'Try an order from the customer view to see it here.',
                                'Аввал фармоиши санҷишӣ диҳед.',
                              )}
                            </p>
                            <button onClick={() => view(false)}>{t('Попробовать', 'Try it', 'Санҷидан')}</button>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="b-site">
                        <strong className={demoName.length > 11 ? 'long-brand' : ''}>
                          {logo && <img src={logo} alt="" />}
                          {demoName}
                        </strong>
                        <div className="b-product">
                          <img
                            key={color + type + photo}
                            loading="lazy"
                            src={
                              photo ||
                              (shop ? photos[color] : service ? '/me/night-code.webp' : '/me/records.webp')
                            }
                            className={shop && !photo ? 'sofa' : ''}
                            alt={item}
                          />
                          <div>
                            <b>{item}</b>
                            {service && (
                              <div className="b-slots">
                                {['10:00', '14:00', '17:00'].map((time) => (
                                  <button
                                    key={time}
                                    aria-pressed={time === slot}
                                    onClick={() => {
                                      setSlot(time);
                                      send('');
                                    }}
                                  >
                                    {time}
                                  </button>
                                ))}
                              </div>
                            )}
                            {shop && !photo && (
                              <div className="b-colors">
                                {palette.map((c, i) => (
                                  <button
                                    key={c}
                                    style={{ background: c }}
                                    aria-label={labels[i]}
                                    aria-pressed={color === i}
                                    onClick={() => update({ color: i })}
                                  />
                                ))}
                              </div>
                            )}
                            <button
                              className="b-order"
                              onClick={() => {
                                send(
                                  type === 'sites' && shop
                                    ? t('Вопрос о товаре', 'Product question', 'Савол дар бораи мол') +
                                        ' · ' +
                                        item
                                    : service
                                      ? item + ' · ' + slot
                                      : item,
                                );
                                view(true);
                              }}
                            >
                              {shop
                                ? type === 'sites'
                                  ? t('Написать', 'Message', 'Навиштан')
                                  : t('Заказать', 'Order', 'Фармоиш')
                                : service
                                  ? t('Записаться', 'Book', 'Сабт шудан')
                                  : goal === 'book'
                                    ? t('Заказать звонок', 'Request a call', 'Занг занед')
                                    : t('Оставить заявку', 'Enquire', 'Дархост')}{' '}
                              ↗
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="b-devices">
                    {[t('Телефон', 'Phone', 'Телефон'), t('Компьютер', 'Desktop', 'Компютер')].map((s, i) => (
                      <button key={s} aria-pressed={desktop === !!i} onClick={() => wide(!!i)}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <small>
                  {t(
                    'Демо. Попробуйте оформить заявку и проверить, как её увидит владелец.',
                    'Demo only. Send a test request to see what the owner receives.',
                    'Намуна. Фармоиш диҳед ва аз тарафи соҳибкор бинед.',
                  )}
                </small>
              </div>
              <div className="b-config">
                <h2 tabIndex={-1}>{names[type]}</h2>
                <p>{selected[2]}</p>
                {example && (
                  <small>
                    {t('По примеру', 'Based on', 'Аз рӯи намунаи')}{' '}
                    {example === 'forma'
                      ? 'FORMA'
                      : example === 'arusdomod'
                        ? 'ArusDomod'
                        : example === 'autoshine'
                          ? 'AutoShine'
                          : example}
                  </small>
                )}
                <div className="b-price">
                  <small>{t('Примерная стоимость', 'Estimated budget', 'Нархи тахминӣ')}</small>
                  <strong aria-live="polite">{amount}</strong>
                </div>
                <a className="a-pill primary" href={tgLink(brief)} target="_blank" rel="noreferrer">
                  {t('Обсудить в Telegram', 'Discuss on Telegram', 'Дар Telegram нависед')} ↗
                </a>
                <details>
                  <summary>
                    {t('Изменить набор функций', 'Choose features', 'Интихоби имкониятҳо')}
                    {options.length > 0 ? ' · +' + options.length : ''}
                  </summary>
                  <div className="b-base">
                    <strong>{names[type]}</strong>
                    {rates[type] ? money(rates[type]) : '—'}
                  </div>
                  <strong className="b-extra">{t('Дополнительно', 'Optional extras', 'Иловаҳо')}</strong>
                  {extras
                    .filter((k) => rates[k])
                    .map((k) => (
                      <label className="b-option" key={k}>
                        <input
                          type="checkbox"
                          checked={options.includes(k)}
                          onChange={(e) =>
                            update({
                              options: e.target.checked ? [...options, k] : options.filter((s) => s !== k),
                            })
                          }
                        />
                        {features[k] || names[k]}
                        <small>+ {money(rates[k])}</small>
                      </label>
                    ))}
                </details>
                <details>
                  <summary>{t('Примерить свой дизайн', 'Try your branding', 'Тарҳи худро санҷед')}</summary>
                  <label>
                    {t('Название бизнеса', 'Business name', 'Номи ширкат')}
                    <input
                      value={brand}
                      placeholder={demoName}
                      maxLength={30}
                      onChange={(e) => update({ brand: e.target.value })}
                    />
                  </label>
                  <div className="b-files">
                    {(['logo', 'photo'] as const).map((k) => (
                      <label key={k}>
                        {plan[k] ? '✓ ' : '＋ '}
                        {k === 'logo' ? t('Логотип', 'Logo', 'Лого') : t('Фото', 'Photo', 'Сурат')}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={async (e) => {
                            const file = e.currentTarget.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            try {
                              if (file.size > 12e6) throw Error();
                              update({ [k]: await thumbnail(file, k === 'logo' ? 150 : 600) });
                            } catch {
                              message(t('Выберите фото до 12 МБ', 'Choose an image under 12 MB', 'То 12 МБ'));
                            }
                          }}
                        />
                      </label>
                    ))}
                    {(photo || logo) && (
                      <button onClick={() => update({ logo: '', photo: '' })}>
                        {t('Убрать', 'Clear', 'Пок кардан')}
                      </button>
                    )}
                  </div>
                  <div className="b-custom">
                    <select
                      aria-label={t('Стиль', 'Style', 'Тарҳ')}
                      value={style}
                      onChange={(e) => update({ style: +e.target.value })}
                    >
                      {[
                        t('Минимализм', 'Minimal', 'Минимализм'),
                        t('Светлый', 'Light', 'Равшан'),
                        t('Контраст', 'Contrast', 'Контраст'),
                      ].map((v, i) => (
                        <option value={i} key={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                    <div className="b-colors">
                      {palette.map((c, i) => (
                        <button
                          key={c}
                          style={{ background: c }}
                          aria-pressed={color === i}
                          aria-label={labels[i]}
                          onClick={() => update({ color: i })}
                        />
                      ))}
                    </div>
                  </div>
                  <a className="b-return" href="#preview">
                    {t('Посмотреть результат ↓', 'Preview changes ↓', 'Дидани натиҷа ↓')}
                  </a>
                </details>
                <div className="b-files">
                  <button onClick={save}>{t('Сохранить', 'Save', 'Нигоҳ доштан')}</button>
                  <button onClick={share}>{t('Скопировать ссылку', 'Copy link', 'Нусхаи пайванд')}</button>
                </div>
                {fallback && (
                  <input aria-label="URL" value={fallback} readOnly onFocus={(e) => e.target.select()} />
                )}
                <small role="status">
                  {saved ||
                    t(
                      'Это предварительный расчёт. Точную цену назову после обсуждения.',
                      'Starting prices combined. Final quote after we talk.',
                      'Аз рӯи нархҳои ибтидоӣ. Нархи ниҳоӣ пас аз суҳбат.',
                    )}
                  {(logo || photo) &&
                    t(
                      ' Изображения остаются на устройстве.',
                      ' Images stay on this device.',
                      ' Суратҳо дар дастгоҳ мемонанд.',
                    )}
                </small>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
function tgLink(text: string) {
  return 'https://t.me/' + site.contact.telegram + '?text=' + encodeURIComponent(text);
}

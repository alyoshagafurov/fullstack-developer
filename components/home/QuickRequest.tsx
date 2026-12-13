'use client';
import { useEffect, useRef, useState } from 'react';
import { useBrief } from '@/components/brief/useBrief';
import {
  BRIEF_SCREENS,
  budgetRanges,
  contactMethods,
  priorities,
  type BriefCopy,
  type ContactMethod,
  type Priority,
  type BudgetRange,
} from '@/lib/content/brief';
import { site } from '@/lib/content/site';
export type Lang = 'ru' | 'en' | 'tg';

function tajik(base: BriefCopy): BriefCopy {
  return {
    ...base,
    projectType: {
      question: 'Чӣ сохтан мехоҳед?',
      hint: 'Як вариантро интихоб кунед. Агар ҳоло намедонед, кӯмак мекунам.',
    },
    options: Object.fromEntries(
      Object.entries({
        Сайт: 'Сомона',
        'Landing Page': 'Лендинг',
        'Корпоративный сайт': 'Сомонаи ширкат',
        'Интернет-магазин': 'Мағозаи онлайн',
        'Web-приложение': 'Веб-барнома',
        'Telegram-бот': 'Боти Telegram',
        'Не знаю': 'Ҳоло намедонам',
        'CRM-система': 'CRM',
        'Android-приложение': 'Android',
        'iOS-приложение': 'iOS',
      }).map(([k, label]) => [k, { label }]),
    ),
    details: { question: 'Дар бораи лоиҳа', hint: 'Кӯтоҳ нависед ё ин қадамро гузаред.' },
    fields: {
      details: { label: 'Чӣ кор кардан лозим аст?', placeholder: 'Масалан, қабули фармоиш дар сомона' },
      questions: { label: 'Саволҳои шумо', placeholder: 'Чиро фаҳмидан мехоҳед?' },
    },
    priority: { question: 'Чӣ муҳимтар аст?', hint: 'Як вариантро интихоб кунед.' },
    priorities: {
      Скорость: { label: 'Суръат', note: 'Зудтар оғоз кардан' },
      Качество: { label: 'Сифат', note: 'Ба ҷузъиёт диққат додан' },
      Цена: { label: 'Нарх', note: 'Дар доираи буҷет мондан' },
    },
    budget: { question: 'Буҷетатон чанд аст?', hint: 'Маблағи тахминиро интихоб кунед.' },
    budgets: {
      'до 3 000 сомони': { label: 'То 3 000 сомонӣ' },
      '3 000–7 000 сомони': { label: '3 000–7 000 сомонӣ' },
      '7 000–15 000 сомони': { label: '7 000–15 000 сомонӣ' },
      'Пока не знаю': { label: 'Ҳоло намедонам' },
    },
    reply: { question: 'Чӣ тавр бо шумо тамос гирам?', hint: 'Дар давоми рӯз худам ҷавоб медиҳам.' },
    name: { ...base.name, label: 'Номи шумо', placeholder: 'Ном' },
    contact: { ...base.contact, label: 'Роҳи тамос' },
    methods: { ...base.methods, Email: { label: 'Почта', placeholder: 'name@gmail.com' } },
    errors: {
      ...base.errors,
      required: 'Тамосро нависед',
      short: 'Ном кӯтоҳ аст',
      phone: 'Рақамро санҷед',
      email: 'Почтаро санҷед',
      type: 'Навъро интихоб кунед',
      priority: 'Як вариантро интихоб кунед',
      budget: 'Буҷетро интихоб кунед',
      name: 'Номро нависед',
      method: 'Роҳи тамосро интихоб кунед',
      check: 'Ҷавобро санҷед',
      failed: 'Фиристода нашуд. Боз санҷед.',
      offline: 'Интернетро санҷед.',
    },
    next: 'Давом',
    back: 'Бозгашт',
    send: 'Фиристодан',
    sending: 'Мефиристам…',
    of: 'аз',
    note: 'Бо фиристодани дархост, шумо ба тамос дар бораи ин лоиҳа розӣ мешавед.',
    done: { ...base.done, title: 'Дархост қабул шуд', personal: 'Дар давоми рӯз бо шумо тамос мегирам.' },
  };
}

type Props = { lang: Lang; reference: string; clear: () => void; copy: BriefCopy };
export function QuickRequest(props: Props) {
  const [receipt, done] = useState('');
  const { lang } = props;
  const t = (r: string, e: string, g: string) => (lang === 'ru' ? r : lang === 'tg' ? g : e);
  const copy = lang === 'tg' ? tajik(props.copy) : props.copy;
  useEffect(() => {
    if (props.reference) done('');
  }, [props.reference]);
  useEffect(() => {
    if (receipt) document.querySelector('.a-received')?.scrollIntoView({ block: 'nearest' });
  }, [receipt]);
  return (
    <section id="builder" className="a-request">
      <div className="a-wrap">
        <div className="a-brief-heading">
          <h2>
            {t(
              'Не знаете, что вам нужно — сайт, бот или магазин?',
              'Not sure what you need — a website, a bot or a store?',
              'Намедонед, чӣ лозим аст — сомона, бот ё мағоза?',
            )}
          </h2>
          <p>
            {t(
              'Ответьте на пару вопросов — подскажу решение и цену.',
              'Answer a couple of questions and I’ll suggest a solution and a price.',
              'Ба ду-се савол ҷавоб диҳед — роҳи ҳал ва нархро мегӯям.',
            )}
          </p>
          <div className="a-direct">
            <a href={'https://t.me/' + site.contact.telegram} target="_blank" rel="noreferrer">
              Telegram ↗
            </a>
            <a href={'https://wa.me/' + site.contact.whatsapp} target="_blank" rel="noreferrer">
              WhatsApp ↗
            </a>
          </div>
        </div>
        {receipt ? (
          <div className="a-brief a-received" role="status">
            <h3>{copy.done.title}</h3>
            <p>
              {receipt} · {copy.done.personal}
            </p>
            <button onClick={() => done('')}>{t('Ещё одна заявка', 'New request', 'Дархости дигар')}</button>
          </div>
        ) : (
          <Questions {...props} copy={copy} done={done} />
        )}
      </div>
    </section>
  );
}

function Questions({ lang, reference, clear, copy, done }: Props & { done: (value: string) => void }) {
  const t = (r: string, e: string, g: string) => (lang === 'ru' ? r : lang === 'tg' ? g : e);
  const brief = useBrief({
    copy,
    serverWordsOk: lang === 'ru',
    draftKey: 'aly-home-brief-v1',
    resumeStep: true,
    onSent: ({ ref }) => {
      done(ref);
      clear();
    },
  });
  const { step, values: v, errors, set, sending, last } = brief;
  const form = useRef<HTMLFormElement>(null);
  const website = useRef<HTMLInputElement>(null);
  const [more, expand] = useState(false);
  const previous = useRef<number | null>(null);
  const method = v.contactMethod as ContactMethod;
  const heading = [copy.projectType, copy.details, copy.priority, copy.budget, copy.reply][step];
  useEffect(() => {
    if (!reference || (previous.current === null && v.projectType)) return;
    set('projectType', reference === 'mimi' ? 'Корпоративный сайт' : 'Интернет-магазин');
  }, [reference]);
  useEffect(() => {
    if (!brief.loaded || previous.current === step) return;
    if (previous.current === null) {
      previous.current = step;
      return;
    }
    previous.current = step;
    const el = form.current!;
    el.querySelector('h3')?.focus({ preventScroll: true });
    const bounds = el.getBoundingClientRect();
    if (bounds.top < 74 || bounds.bottom > window.innerHeight) el.scrollIntoView({ block: 'start' });
  }, [step, brief.loaded]);
  const extraTypes = ['Telegram Mini App', 'iOS-приложение', 'Android-приложение', 'CRM-система'];
  const showMore = more || extraTypes.includes(v.projectType);
  const error = (text?: string) => text && <p role="alert">{text}</p>;
  function choice(
    field: 'projectType' | 'priority' | 'budget' | 'contactMethod',
    key: string,
    label: string,
    note?: string,
  ) {
    return (
      <button
        type="button"
        key={key}
        aria-pressed={v[field] === key}
        onClick={() => {
          if (field === 'contactMethod' && method && key !== method) {
            const group = (m: string) =>
              m === 'Телефон' || m === 'WhatsApp' ? 'tel' : m === 'Email' ? 'email' : 'handle';
            if (group(method) !== group(key)) set('contact', '');
          }
          set(field, key);
        }}
      >
        <span>
          {label}
          {note && <small>{note}</small>}
        </span>
        <i aria-hidden="true" />
      </button>
    );
  }
  const example =
    v.projectType === 'Интернет-магазин'
      ? t(
          'Какие товары продаёте? Как принимаете заказы?',
          'What do you sell and how do you take orders?',
          'Чӣ мефурӯшед ва чӣ хел фармоиш мегиред?',
        )
      : v.projectType.startsWith('Telegram')
        ? t(
            'Что клиент должен уметь делать в Telegram?',
            'What should customers do in Telegram?',
            'Мизоҷ дар Telegram чӣ кор карда тавонад?',
          )
        : copy.fields.details.placeholder;
  const phone = method === 'Телефон' || method === 'WhatsApp';
  const skip = step === 1 && !v.details.trim() && !v.questions.trim();
  const summary = [
    copy.options[v.projectType]?.label || v.projectType,
    copy.priorities[v.priority as Priority]?.label,
    copy.budgets[v.budget as BudgetRange]?.label,
  ].filter(Boolean);
  return (
    <form
      ref={form}
      className="a-brief"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (sending) return;
        const questions = [v.questions.trim(), reference ? 'Пример сайта — ' + reference : '']
          .filter(Boolean)
          .join('\n');
        brief.advance({ quickRequest: true, questions }, website.current?.value);
      }}
    >
      <input ref={website} name="website" hidden tabIndex={-1} autoComplete="off" />
      <fieldset disabled={sending}>
        <div className="a-step">
          <span>
            {t('Шаг', 'Step', 'Қадам')} {step + 1} {copy.of} {BRIEF_SCREENS}
          </span>
          <div>
            {Array.from({ length: BRIEF_SCREENS }, (_, i) => (
              <i key={i} data-active={i <= step} />
            ))}
          </div>
        </div>
        <div key={step} className="a-question">
          <h3 tabIndex={-1}>{heading.question}</h3>
          <p>{heading.hint}</p>
          {reference && (
            <button type="button" className="a-reference" onClick={clear}>
              {t('Пример', 'Reference', 'Намуна')} · {reference}　×
            </button>
          )}
          {step === 0 && (
            <>
              <div className="a-choices">
                {Array.from(new Set([...brief.types, ...(showMore ? extraTypes : [])])).map((k) =>
                  choice('projectType', k, copy.options[k]?.label || k),
                )}
                {!showMore && (
                  <button type="button" className="a-more" onClick={() => expand(true)}>
                    {t('Другой проект', 'Other projects', 'Лоиҳаи дигар')} ＋
                  </button>
                )}
              </div>
              {error(errors.projectType)}
            </>
          )}
          {step === 1 &&
            (['details', 'questions'] as const).map((k) => (
              <label key={k}>
                {copy.fields[k].label}
                <textarea
                  name={k}
                  rows={k === 'details' ? 3 : 2}
                  maxLength={k === 'details' ? 1800 : 1000}
                  value={v[k]}
                  placeholder={k === 'details' ? example : copy.fields[k].placeholder}
                  onChange={(e) => set(k, e.target.value)}
                />
                {error(errors[k])}
              </label>
            ))}
          {step === 2 && (
            <>
              <div className="a-choices single">
                {priorities.map((k) => choice('priority', k, copy.priorities[k].label, copy.priorities[k].note))}
              </div>
              {error(errors.priority)}
            </>
          )}
          {step === 3 && (
            <>
              <div className="a-choices single">
                {budgetRanges.map((k) => choice('budget', k, copy.budgets[k].label))}
              </div>
              {error(errors.budget)}
            </>
          )}
          {last && (
            <>
              <div className="a-answers">{summary.join(' · ')}</div>
              <label>
                {copy.name.label}
                <input
                  name="name"
                  autoComplete="name"
                  maxLength={120}
                  value={v.name}
                  placeholder={copy.name.placeholder}
                  onChange={(e) => set('name', e.target.value)}
                />
                {error(errors.name)}
              </label>
              <div className="a-choices methods" role="group" aria-label={copy.contact.label}>
                {contactMethods.map((k) => choice('contactMethod', k, copy.methods[k].label))}
              </div>
              {error(errors.contactMethod)}
              {method && (
                <label>
                  {copy.methods[method].label}
                  <input
                    name="contact"
                    autoComplete={phone ? 'tel' : method === 'Email' ? 'email' : 'off'}
                    inputMode={phone ? 'tel' : method === 'Email' ? 'email' : 'text'}
                    autoCapitalize="none"
                    maxLength={200}
                    placeholder={copy.methods[method].placeholder}
                    value={v.contact}
                    onChange={(e) => set('contact', e.target.value)}
                  />
                  {error(errors.contact)}
                </label>
              )}
            </>
          )}
        </div>
        {error(brief.formError)}
        <div className="a-next">
          {step > 0 && (
            <button type="button" onClick={brief.back}>
              {copy.back}
            </button>
          )}
          <button type="submit" className="a-pill primary">
            {sending ? copy.sending : last ? copy.send : skip ? t('Пропустить', 'Skip', 'Гузаред') : copy.next}
            {!last && ' →'}
          </button>
        </div>
        {last && <small className="a-consent">{copy.note}</small>}
      </fieldset>
    </form>
  );
}

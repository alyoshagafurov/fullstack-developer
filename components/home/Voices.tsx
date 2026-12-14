'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRow } from '@/components/home/useRow';
import { RowNav } from '@/components/home/RowNav';

/*
 * Reviews on the home page: a row of cards to swipe, drag or step through
 * with the arrows. Scrolling down goes straight past them.
 *
 * Leaving a review opens a form over the page. It posts to /api/review — the
 * same door the Telegram Mini App uses — so the review lands unpublished and
 * the owner gets it in the bot with «Опубликовать» under it.
 */

export type Voice = {
  name: string;
  company: string | null;
  text: string;
  rating: number | null;
  gender: 'male' | 'female' | null;
};

type T = (ru: string, en: string, tg: string) => string;

function Star({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden className={on ? 'on' : undefined}>
      <path d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8 6.2 20.1l1.4-6.4L2.7 9.3l6.5-.7z" />
    </svg>
  );
}

function Face({ voice }: { voice: Voice }) {
  if (voice.gender) {
    return <img className="v-face" src={voice.gender === 'male' ? '/avatars/man.webp' : '/avatars/woman.webp'} alt="" width={56} height={56} loading="lazy" />;
  }
  return (
    <span className="v-face" aria-hidden>
      {voice.name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

export function Voices({ voices, t }: { voices: Voice[]; t: T }) {
  const [open, setOpen] = useState(false);
  const count = voices.length;
  const row = useRow(count);

  return (
    <section id="reviews" className="v-sec" aria-roledescription="carousel" aria-label={t('Отзывы', 'Reviews', 'Андешаҳо')}>
      <div className="s-wrap v-top">
        <h2>{t('Отзывы', 'Reviews', 'Андешаҳо')}</h2>
        <div className="v-tools">
          <button type="button" className="v-write" onClick={() => setOpen(true)}>
            {t('Оставить отзыв', 'Leave a review', 'Андеша гузоштан')}
          </button>
          {count > 1 && (
            <RowNav
              at={row.at}
              count={count}
              go={row.go}
              className="h-nav v-arrows"
              labels={[t('Предыдущий отзыв', 'Previous review', 'Андешаи пешина'), t('Следующий отзыв', 'Next review', 'Андешаи навбатӣ')]}
            />
          )}
        </div>
      </div>

      {count > 0 ? (
        <div ref={row.ref} className="v-track">
          {voices.map((v, i) => (
            <figure
              key={v.name + v.text.slice(0, 12)}
              className={'v-card' + (v.text.length > 260 ? ' long' : '')}
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${count}`}
            >
              <div className="v-head">
                {v.rating ? (
                  <div className="v-stars" role="img" aria-label={t(`Оценка ${v.rating} из 5`, `Rated ${v.rating} of 5`, `Баҳо ${v.rating} аз 5`)}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} on={n <= (v.rating ?? 0)} />
                    ))}
                  </div>
                ) : (
                  <span />
                )}
                <span className="v-mark" aria-hidden>
                  ”
                </span>
              </div>
              <blockquote>{v.text}</blockquote>
              <figcaption>
                <Face voice={v} />
                <span>
                  <b>{v.name}</b>
                  {v.company && <small>{v.company}</small>}
                </span>
              </figcaption>
            </figure>
          ))}
          <div className="v-card v-ask">
            <p>{t('Работали со мной?', 'Worked with me?', 'Бо ман кор кардед?')}</p>
            <button type="button" className="v-write" onClick={() => setOpen(true)}>
              {t('Оставить отзыв', 'Leave a review', 'Андеша гузоштан')}
            </button>
          </div>
        </div>
      ) : (
        <p className="s-wrap v-empty">
          {t('Здесь будут отзывы клиентов. Будьте первым.', 'Client reviews will appear here. Be the first.', 'Андешаҳои мизоҷон дар ин ҷо мешаванд. Аввалин шавед.')}
        </p>
      )}

      {count > 1 && (
        <div className="s-wrap h-bar" aria-hidden>
          <i style={{ transform: `scaleX(${Math.max(0.04, row.progress)})` }} />
        </div>
      )}
      <ReviewDialog open={open} onClose={() => setOpen(false)} t={t} />
    </section>
  );
}

type Fields = { name: string; company: string; text: string; rating: number; gender: '' | 'male' | 'female'; website: string };
const empty: Fields = { name: '', company: '', text: '', rating: 0, gender: '', website: '' };

function ReviewDialog({ open, onClose, t }: { open: boolean; onClose: () => void; t: T }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const started = useRef(0);
  const [fields, setFields] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields | 'form', string>>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      started.current = Date.now();
      el.showModal();
    }
    if (!open && el.open) el.close();
  }, [open]);

  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => {
    setFields((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  function check(): boolean {
    const next: typeof errors = {};
    if (fields.name.trim().length < 2) next.name = t('Как вас зовут?', 'What is your name?', 'Номатон чист?');
    if (fields.text.trim().length < 20)
      next.text = t('Хотя бы пару предложений', 'A couple of sentences at least', 'Ақаллан ду ҷумла');
    if (fields.text.trim().length > 1200) next.text = t('До 1200 знаков', 'Up to 1200 characters', 'То 1200 аломат');
    if (!fields.rating) next.rating = t('Поставьте оценку', 'Pick a rating', 'Баҳо гузоред');
    if (!fields.gender) next.gender = t('Выберите фото', 'Pick a photo', 'Суратро интихоб кунед');
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (state === 'sending' || !check()) return;
    setState('sending');
    try {
      const res = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, startedAt: started.current }),
      });
      if (res.ok) {
        setState('done');
        setFields(empty);
        return;
      }
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      setErrors({ form: body.error ?? t('Не получилось отправить. Попробуйте ещё раз.', 'Could not send. Please try again.', 'Фиристода нашуд. Боз кӯшиш кунед.') });
    } catch {
      setErrors({ form: t('Нет связи. Попробуйте ещё раз.', 'No connection. Please try again.', 'Пайваст нест. Боз кӯшиш кунед.') });
    }
    setState('idle');
  }

  function close() {
    onClose();
    if (state === 'done') setState('idle');
  }

  return (
    <dialog
      ref={dialog}
      className="v-dialog"
      aria-labelledby="review-title"
      onClose={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="v-sheet">
        <button type="button" className="v-close" onClick={close} aria-label={t('Закрыть', 'Close', 'Пӯшидан')}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>

        {state === 'done' ? (
          <div className="v-thanks">
            <h3 id="review-title">{t('Спасибо!', 'Thank you!', 'Ташаккур!')}</h3>
            <p>
              {t(
                'Отзыв отправлен. Он появится здесь и в Telegram-боте, как только я его проверю.',
                'Your review is in. It will appear here and in the Telegram bot once I have checked it.',
                'Андеша фиристода шуд. Баъди тафтиш дар ин ҷо ва дар боти Telegram пайдо мешавад.',
              )}
            </p>
            <button type="button" className="v-send" onClick={close}>
              {t('Готово', 'Done', 'Тайёр')}
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <h3 id="review-title">{t('Ваш отзыв', 'Your review', 'Андешаи шумо')}</h3>
            <p className="v-hint">
              {t(
                'Расскажите, что вам было нужно и что получилось.',
                'Tell me what you needed and what came out of it.',
                'Нависед, ки ба шумо чӣ лозим буд ва чӣ натиҷа шуд.',
              )}
            </p>

            <div className="v-row">
              <label>
                <span>{t('Имя', 'Name', 'Ном')}</span>
                <input value={fields.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" maxLength={80} aria-invalid={!!errors.name} />
                {errors.name && <em>{errors.name}</em>}
              </label>
              <label>
                <span>
                  {t('Компания', 'Company', 'Ширкат')} <small>{t('необязательно', 'optional', 'ихтиёрӣ')}</small>
                </span>
                <input value={fields.company} onChange={(e) => set('company', e.target.value)} autoComplete="organization" maxLength={120} />
              </label>
            </div>

            <label>
              <span>{t('Отзыв', 'Review', 'Андеша')}</span>
              <textarea value={fields.text} onChange={(e) => set('text', e.target.value)} rows={5} maxLength={1200} aria-invalid={!!errors.text} />
              {errors.text && <em>{errors.text}</em>}
            </label>

            <fieldset className="v-rate">
              <legend>{t('Оценка', 'Rating', 'Баҳо')}</legend>
              <div>
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n} className={n <= fields.rating ? 'on' : undefined}>
                    <input type="radio" name="rating" value={n} checked={fields.rating === n} onChange={() => set('rating', n)} />
                    <Star on={n <= fields.rating} />
                    <span className="sr-only">{n}</span>
                  </label>
                ))}
              </div>
              {errors.rating && <em>{errors.rating}</em>}
            </fieldset>

            <fieldset className="v-pick">
              <legend>{t('Фото рядом с отзывом', 'Photo beside the review', 'Сурат дар паҳлӯи андеша')}</legend>
              <div>
                {(['male', 'female'] as const).map((g) => (
                  <label key={g} className={fields.gender === g ? 'on' : undefined}>
                    <input type="radio" name="gender" value={g} checked={fields.gender === g} onChange={() => set('gender', g)} />
                    <img src={g === 'male' ? '/avatars/man.webp' : '/avatars/woman.webp'} alt="" width={48} height={48} />
                    <span>{g === 'male' ? t('Мужчина', 'Man', 'Мард') : t('Женщина', 'Woman', 'Зан')}</span>
                  </label>
                ))}
              </div>
              {errors.gender && <em>{errors.gender}</em>}
            </fieldset>

            {/* For bots only: people never see it */}
            <input className="v-trap" tabIndex={-1} autoComplete="off" value={fields.website} onChange={(e) => set('website', e.target.value)} aria-hidden />

            {errors.form && <p className="v-error">{errors.form}</p>}
            <button type="submit" className="v-send" disabled={state === 'sending'}>
              {state === 'sending' ? t('Отправляю…', 'Sending…', 'Фиристода истодааст…') : t('Отправить отзыв', 'Send review', 'Фиристодани андеша')}
            </button>
            <p className="v-note">
              {t(
                'Отзыв появится после проверки — на сайте и в Telegram-боте.',
                'It goes live after a check, on the site and in the Telegram bot.',
                'Андеша баъди тафтиш дар сайт ва боти Telegram пайдо мешавад.',
              )}
            </p>
          </form>
        )}
      </div>
    </dialog>
  );
}

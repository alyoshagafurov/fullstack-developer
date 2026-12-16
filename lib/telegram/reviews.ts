import 'server-only';
import { InlineKeyboard, type Context } from 'grammy';
import { prisma } from '@/lib/prisma';
import { site } from '@/lib/content/site';
import { escapeHtml, isAdmin } from '@/lib/telegram/api';
import { revalidateSite } from '@/lib/i18n/revalidate';

/*
 * Reviews in the bot, both ways round.
 *
 * The owner: a review left on the site arrives with two buttons under it,
 * «Опубликовать» and «Отклонить». One press and it is on the home page (or
 * gone), without opening the panel.
 *
 * A visitor: «Отзывы» shows the published ones one at a time, the same list
 * the site's carousel reads, with arrows that page through them in place.
 *
 * Callback data is `rv:<action>:<arg>` — short enough for Telegram's 64 bytes
 * with a cuid on the end.
 */

const html = { parse_mode: 'HTML' as const };

/** The buttons under a new-review notification. */
export function moderationKeyboard(id: string): InlineKeyboard {
  return new InlineKeyboard()
    .text('Опубликовать', `rv:ok:${id}`)
    .text('Отклонить', `rv:no:${id}`)
    .row()
    .webApp('Открыть в панели', `${site.url}/mini/admin?tab=reviews`);
}

const stars = (rating: number | null) => (rating ? '★'.repeat(rating) + '☆'.repeat(5 - rating) : '');

/** Published reviews in the order the site shows them. */
function published() {
  return prisma.testimonial.findMany({
    where: { published: true },
    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    take: 30,
    select: { name: true, company: true, text: true, rating: true },
  });
}

/** One review as a message, with arrows to the neighbours. */
async function reviewCard(index: number): Promise<{ text: string; keyboard: InlineKeyboard } | null> {
  const rows = await published();
  if (rows.length === 0) return null;
  const i = ((index % rows.length) + rows.length) % rows.length;
  const r = rows[i];
  const text = [
    r.rating ? `<b>${stars(r.rating)}</b>` : null,
    `<blockquote>${escapeHtml(r.text)}</blockquote>`,
    `<b>${escapeHtml(r.name)}</b>${r.company ? ` · ${escapeHtml(r.company)}` : ''}`,
    `<i>${i + 1} из ${rows.length}</i>`,
  ]
    .filter(Boolean)
    .join('\n\n');
  const keyboard = new InlineKeyboard();
  if (rows.length > 1) keyboard.text('←', `rv:show:${i - 1}`).text('→', `rv:show:${i + 1}`).row();
  keyboard.webApp('Оставить отзыв', `${site.url}/mini/review`).url('На сайте', `${site.url}/ru#reviews`);
  return { text, keyboard };
}

/** A visitor asked to see reviews: a new message with the first one. */
export async function sendReviews(ctx: Context): Promise<void> {
  const card = await reviewCard(0);
  if (!card) {
    await ctx.reply('Отзывов пока нет.', {
      reply_markup: new InlineKeyboard().webApp('Оставить отзыв', `${site.url}/mini/review`),
    });
    return;
  }
  await ctx.reply(card.text, { ...html, reply_markup: card.keyboard });
}

/**
 * Every `rv:` button. Returns false when the data is not one of ours, so the
 * caller can try its other handlers.
 */
export async function reviewCallback(ctx: Context, data: string): Promise<boolean> {
  const [kind, action, arg] = data.split(':');
  if (kind !== 'rv') return false;

  if (action === 'show') {
    const card = await reviewCard(Number.parseInt(arg ?? '0', 10) || 0);
    await ctx.answerCallbackQuery();
    if (!card) return true;
    try {
      await ctx.editMessageText(card.text, { ...html, reply_markup: card.keyboard });
    } catch {
      // "message is not modified" when there is only one review: nothing to do.
    }
    return true;
  }

  if (action === 'list') {
    await ctx.answerCallbackQuery();
    await sendReviews(ctx);
    return true;
  }

  if (action === 'ok' || action === 'no') {
    // The owner's buttons. A visitor who somehow has one gets nothing.
    if (!isAdmin(ctx.from?.id) || !arg) {
      await ctx.answerCallbackQuery();
      return true;
    }
    const row = await prisma.testimonial.findUnique({ where: { id: arg }, select: { id: true } });
    if (!row) {
      await ctx.answerCallbackQuery({ text: 'Этого отзыва уже нет' });
      await ctx.editMessageReplyMarkup().catch(() => undefined);
      return true;
    }
    if (action === 'ok') {
      await prisma.testimonial.update({ where: { id: arg }, data: { published: true } });
    } else {
      await prisma.testimonial.delete({ where: { id: arg } });
    }
    revalidateSite('/', '/reviews');

    const verdict = action === 'ok' ? 'Опубликован — уже на сайте и в боте.' : 'Отклонён и удалён.';
    await ctx.answerCallbackQuery({ text: verdict });
    const message = ctx.callbackQuery?.message;
    const original = message && 'text' in message ? message.text : '';
    try {
      // The notification keeps its words; the buttons give way to the verdict.
      await ctx.editMessageText(`${escapeHtml(original ?? '')}\n\n<b>${verdict}</b>`, html);
    } catch {
      await ctx.editMessageReplyMarkup().catch(() => undefined);
    }
    return true;
  }

  await ctx.answerCallbackQuery();
  return true;
}

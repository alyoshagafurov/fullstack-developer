import 'server-only';
import { InlineKeyboard } from 'grammy';
import { prisma } from '@/lib/prisma';
import { isPriority } from '@/lib/content/brief';
import { site } from '@/lib/content/site';
import { adminIds, botToken, escapeHtml, sendWithRetry } from '@/lib/telegram/api';
import { moderationKeyboard } from '@/lib/telegram/reviews';
import {
  confirmation,
  glue,
  notification,
  notificationButtons,
} from '@/lib/telegram/texts';

/*
 * Messages the application sends on its own: the owner hears about a new lead,
 * the client hears that their project moved. Both are fire-and-forget from the
 * caller's point of view and safe to call when the bot is not configured — they
 * simply do nothing.
 */

const when = (date: Date) =>
  date.toLocaleString('ru-RU', {
    timeZone: 'Asia/Dushanbe',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const sourceLabel: Record<string, string> = { site: 'сайт', telegram: 'Telegram' };

/** What a client is told the moment their brief is stored: that it arrived, and when to expect an answer. */
export function briefReceipt(): string {
  return escapeHtml(confirmation);
}

/**
 * Hand the receipt to a chat Telegram has vouched for, and turn that chat's
 * notifications on so later status changes find it too.
 *
 * Called after the response has gone out: a client should not wait on Telegram
 * to learn that their brief is in.
 */
export async function notifyClientBrief(chatId: string): Promise<void> {
  if (!botToken()) return;
  try {
    await sendWithRetry(chatId, briefReceipt());
  } catch (error) {
    console.error(
      `[bot] notifyClientBrief failed: ${(error as Error)?.constructor?.name ?? 'Error'}`,
    );
  }
}

/** A t.me link for a contact that is a handle or a phone; nothing otherwise. */
export function contactUrl(contact: string | null | undefined): string | undefined {
  const value = (contact ?? '').trim();
  const handle = value.match(/^@?([a-zA-Z][a-zA-Z0-9_]{4,31})$/);
  if (handle) return `https://t.me/${handle[1]}`;
  const digits = value.replace(/[\s()-]/g, '');
  if (/^\+?\d{9,15}$/.test(digits)) return `https://t.me/+${digits.replace(/^\+/, '')}`;
  return undefined;
}

type LeadForCard = {
  id: string;
  ref: string;
  name: string;
  company: string | null;
  projectType: string;
  description: string;
  goal: string;
  features: string | null;
  budget: string;
  timeline: string;
  contact: string | null;
  email: string;
  extra: string | null;
  createdAt: Date;
  source: string;
  status: string;
};

const line = (label: string, value: string | null | undefined) =>
  value ? `${label}: <b>${escapeHtml(value)}</b>` : null;
/** The client's own words, at whatever length, set apart as a quote. */
const quote = (label: string, value: string | null | undefined) =>
  value ? `\n${label}\n<blockquote>${escapeHtml(value)}</blockquote>` : null;

/** 14.3 — the notification body. Also the card the owner opens later. */
export function leadCard(lead: LeadForCard, title: string = notification.title): string {
  // An email chosen as the contact is already in `contact` ("Email: …"); don't say it twice.
  const contact = [lead.contact, lead.contact?.includes(lead.email) ? '' : lead.email]
    .filter(Boolean)
    .join(' · ');
  return [
    `<b>${escapeHtml(title)}</b> · <code>${escapeHtml(lead.ref)}</code>`,
    '',
    line(notification.name, lead.name),
    line(notification.company, lead.company),
    line(notification.projectType, lead.projectType),
    // The form's priority lives on `goal`; an older lead's goal is free text and keeps its old label.
    line(isPriority(lead.goal) ? notification.priority : notification.goal, lead.goal),
    line(notification.features, lead.features),
    line(notification.budget, lead.budget),
    line(notification.timeline, lead.timeline),
    line(notification.contact, contact),
    line(notification.createdAt, when(lead.createdAt)),
    line(notification.source, sourceLabel[lead.source] ?? lead.source),
    // the client's own words last, as quotes
    quote(notification.description, lead.description),
    quote(notification.extra, lead.extra),
  ]
    .filter((row) => row !== null)
    .join('\n');
}

/** The panel, opened straight at one lead. */
export function miniLeadUrl(leadId: string): string {
  return `${site.url}/mini/admin?lead=${encodeURIComponent(leadId)}`;
}

/*
 * The two buttons under a new lead.
 *
 * «Открыть заявку» used to be a plain link to /admin/applications/<id>, which
 * Telegram opens in its own browser — a browser carrying no admin session, so
 * every single press landed on the login form. It is a `web_app` now: the panel
 * opens over the chat, already at this lead, and proves who the owner is with
 * the signature Telegram attaches to the launch.
 *
 * The third button is gone. «Изменить статус» printed a card into the chat with
 * the statuses beneath it; that card is the panel's lead screen now, and it
 * does more there than it ever could here.
 */
export function notificationKeyboard(lead: { id: string; contact: string | null }): InlineKeyboard {
  const keyboard = new InlineKeyboard().webApp(notificationButtons.open, miniLeadUrl(lead.id));
  const url = contactUrl(lead.contact);
  if (url) keyboard.url(notificationButtons.contact, url);
  return keyboard;
}

/** Tells every admin. Called right after the row is written, off the response. */
export async function notifyNewLead(leadId: string): Promise<void> {
  if (!botToken()) return;
  const admins = adminIds();
  if (admins.size === 0) return;

  try {
    const lead = await prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead) return;
    const text = leadCard(lead);
    const keyboard = notificationKeyboard(lead);
    await Promise.all([...admins].map((id) => sendWithRetry(id, text, { reply_markup: keyboard })));
  } catch (error) {
    console.error(`[bot] notifyNewLead failed: ${(error as Error)?.constructor?.name ?? 'Error'}`);
  }
}

/** A review left through the site is waiting. The owner decides with the buttons under it. */
export async function notifyNewReview(id: string): Promise<void> {
  if (!botToken()) return;
  const admins = adminIds();
  if (admins.size === 0) return;
  try {
    const row = await prisma.testimonial.findUnique({
      where: { id },
      select: { name: true, company: true, rating: true, text: true },
    });
    if (!row) return;
    const stars = row.rating ? '★'.repeat(row.rating) + '☆'.repeat(5 - row.rating) : '';
    const excerpt = row.text.length > 300 ? `${row.text.slice(0, 300)}…` : row.text;
    const text = [
      '<b>Новый отзыв.</b> Ждёт проверки',
      '',
      `${escapeHtml(row.name)}${row.company ? ` · ${escapeHtml(row.company)}` : ''}${stars ? ` · ${stars}` : ''}`,
      '',
      `<blockquote>${escapeHtml(excerpt)}</blockquote>`,
    ].join('\n');
    // Publish or reject right here; the panel is one row below for anything else.
    const keyboard = moderationKeyboard(id);
    await Promise.all([...admins].map((chat) => sendWithRetry(chat, text, { reply_markup: keyboard })));
  } catch (error) {
    console.error(`[bot] notifyNewReview failed: ${(error as Error)?.constructor?.name ?? 'Error'}`);
  }
}

import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { site } from '@/lib/content/site';
import { botDescription, botShortDescription, clientCommands, ownerCommands } from '@/lib/telegram/texts';
import { Api, InputFile } from 'grammy';

/*
 * The raw Bot API client, shared by the bot's handlers and by the parts of the
 * application that only ever send — the lead endpoint and the admin's status
 * action. Built once per instance from the environment; the token is read here
 * and nowhere else.
 */

let client: Api | undefined;

export function botToken(): string | undefined {
  return process.env.TELEGRAM_BOT_TOKEN || undefined;
}

export function getApi(): Api {
  if (!client) {
    const token = botToken();
    if (!token) throw new Error('TELEGRAM_BOT_TOKEN is not set');
    client = new Api(token);
  }
  return client;
}

/*
 * The bot's own @handle, for a t.me link built outside Telegram — the
 * Instagram auto-reply is the one caller so far. Never hardcoded, the same
 * principle as everywhere else this username is read: ask Telegram, once per
 * instance, and cache the answer rather than keep asking.
 */
let cachedUsername: string | null | undefined;

export async function getBotUsername(): Promise<string | null> {
  if (cachedUsername !== undefined) return cachedUsername;
  if (!botToken()) return null;
  try {
    const me = await getApi().getMe();
    cachedUsername = me.username ?? null;
  } catch (error) {
    console.warn(`[bot] getBotUsername failed: ${(error as Error)?.constructor?.name ?? 'Error'}`);
    return null; // not cached — the next call tries again
  }
  return cachedUsername;
}

/*
 * Teach Telegram the commands the bot answers.
 *
 * Two lists: everyone in a private chat gets the visitor's three, and each
 * owner id gets the full one registered against that chat alone. The menu
 * button is pointed at the list as well, so the "/" is there to press rather
 * than something you have to know about.
 *
 * Called when the webhook is connected, so one button in the admin sets up
 * both halves and there is nothing else to remember.
 */
export async function syncCommands(): Promise<number> {
  const api = getApi();
  await api.setMyCommands([...clientCommands], { scope: { type: 'all_private_chats' } });
  // The words in an empty chat and on the profile, in step with the greeting.
  await api.setMyDescription(botDescription).catch(() => undefined);
  await api.setMyShortDescription(botShortDescription).catch(() => undefined);
  // The bot's face: the logo on cream (public/bot/avatar.jpg).
  await api
    .setMyProfilePhoto({ type: 'static', photo: new InputFile(new URL(`${site.url}/bot/avatar.jpg`)) })
    .catch((error: Error) => console.warn(`[bot] profile photo failed: ${error?.constructor?.name ?? 'Error'}`));

  let scopes = 1;
  for (const id of adminIds()) {
    await api.setMyCommands([...ownerCommands], { scope: { type: 'chat', chat_id: id } });
    await setMenuButton(id, true);
    scopes += 1;
  }

  // The default, for every chat that has not been given its own.
  await api.setChatMenuButton({ menu_button: menuButton(false) });
  return scopes;
}

/*
 * The blue button at the bottom of the chat.
 *
 * Telegram gives a chat exactly one, so who is looking decides what it opens.
 * The owner lands in the panel: that is what he opens it for every time, and a
 * welcome screen between him and his leads is a tap he pays forty times a week.
 * Everyone else lands on the welcome — the two or three things a visitor came
 * for, set the way the site is set.
 *
 * This used to be installed only from the web admin, by the same button that
 * connects the webhook, so it depended on a step that is easy never to take —
 * and it was not taken: the owner pressed /start and saw the old command list.
 * It is now installed on /start itself, for that chat, which is the one moment
 * every person passes through and the moment the button starts to matter.
 */
function menuButton(owner: boolean) {
  return {
    type: 'web_app' as const,
    text: owner ? 'Админка' : 'Открыть',
    web_app: { url: owner ? `${site.url}/mini/admin` : `${site.url}/mini` },
  };
}

export async function setMenuButton(chatId: number, owner: boolean): Promise<void> {
  try {
    await getApi().setChatMenuButton({ chat_id: chatId, menu_button: menuButton(owner) });
  } catch (error) {
    // A menu button is a convenience; /start must answer whether it lands or not.
    console.warn(`[bot] setMenuButton failed: ${(error as Error)?.constructor?.name ?? 'Error'}`);
  }
}

/**
 * The owner's numeric ids. Empty means the owner's side of the bot is closed.
 *
 * Parsed strictly, which it was not before. `parseInt` reads as far as it can
 * and keeps whatever it got, so `1e9` became the id 1 and `007` became 7: a
 * typo in an environment variable turned quietly into a different, real
 * Telegram account, and the settings screen — counting the set — agreed that
 * one admin was configured. This list is now the only thing standing between
 * "someone in Telegram" and the owner's clients, so anything that is not a
 * plain decimal id is dropped and said out loud rather than trimmed into a
 * stranger.
 *
 * Sixteen digits is above every id Telegram issues and below 2^53, where two
 * different ids would begin comparing equal.
 */
const ID = /^[1-9][0-9]{0,15}$/;

export function adminIds(): Set<number> {
  const ids = new Set<number>();

  for (const raw of (process.env.TELEGRAM_ADMIN_IDS ?? '').split(',')) {
    const part = raw.trim();
    if (!part) continue;
    if (!ID.test(part)) {
      // Loud at boot, so a typo is found in a deploy log rather than by
      // wondering why the panel refuses the person who owns it.
      console.warn('[bot] TELEGRAM_ADMIN_IDS: значение отброшено, это не Telegram id');
      continue;
    }
    ids.add(Number(part));
  }

  return ids;
}

export function isAdmin(userId: number | undefined): boolean {
  return userId !== undefined && adminIds().has(userId);
}

/*
 * Routing a reply back to the person who asked.
 *
 * When a visitor writes to the bot, the question is relayed to the owner with a
 * marker naming the chat it came from, and his reply is sent back to whatever
 * that marker says. The marker used to be a plain `#chat<id>`, read out of the
 * message being replied to with a single regex — and that message is mostly
 * text other people wrote.
 *
 * Two ways in followed. A visitor could set the name on their Telegram account
 * to `#chat-100…`, which lands in the relay line ahead of the real marker, and
 * the first match won. And a lead notification carries a four-thousand
 * character description straight off the public form while containing no
 * legitimate marker at all — so whatever an attacker typed there was the only
 * match, and the owner replying to a new lead sent his answer to a stranger.
 *
 * So the marker now carries a short code over the chat id, keyed on the bot
 * token. Forging one means knowing the token. Every candidate in the text is
 * checked rather than just the first, so a planted marker no longer shadows the
 * real one: it fails and the search moves on.
 */
const RELAY = /#c(-?\d+)\.([0-9a-f]{10})/g;

function relayMac(chatId: string): string {
  const token = botToken();
  if (!token) return '';
  return createHmac('sha256', 'BotRelay').update(`${token}\n${chatId}`).digest('hex').slice(0, 10);
}

/** The marker the bot writes into a relayed question. Empty when unconfigured. */
export function relayTag(chatId: string): string {
  const mac = relayMac(chatId);
  return mac ? `#c${chatId}.${mac}` : '';
}

/** The chat a reply belongs to, or null when nothing in the text proves one. */
export function relayTarget(text: string): string | null {
  for (const [, chatId, mac] of text.matchAll(RELAY)) {
    const expected = relayMac(chatId);
    if (!expected || mac.length !== expected.length) continue;
    if (timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return chatId;
  }
  return null;
}

export function escapeHtml(value: string | null | undefined): string {
  return (value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Sends once and retries twice more with a growing pause. A failure never
 * throws past here and never logs the text: the chat id and the error class
 * are all a log line gets.
 */
export async function sendWithRetry(
  chatId: number | string,
  text: string,
  extra?: Parameters<Api['sendMessage']>[2],
): Promise<boolean> {
  const api = getApi();
  const pauses = [0, 600, 1800];
  for (let attempt = 0; attempt < pauses.length; attempt += 1) {
    if (pauses[attempt]) await new Promise((r) => setTimeout(r, pauses[attempt]));
    try {
      await api.sendMessage(chatId, text, { parse_mode: 'HTML', ...extra });
      return true;
    } catch (error) {
      const name = (error as Error)?.constructor?.name ?? 'Error';
      // A blocked bot or a dead chat will not recover on retry.
      const message = String((error as Error)?.message ?? '');
      if (/blocked|deactivated|chat not found/i.test(message)) {
        console.warn(`[bot] send skipped (${name}) chat=${chatId}`);
        return false;
      }
      if (attempt === pauses.length - 1) {
        console.error(`[bot] send failed (${name}) chat=${chatId}`);
        return false;
      }
    }
  }
  return false;
}

export type BotStatus = {
  token: boolean;
  secret: boolean;
  admins: number;
  username: string | null;
  webhookUrl: string | null;
  pending: number;
  lastError: string | null;
};

/** What the settings screen shows. Reads presence, never values. */
export async function botStatus(): Promise<BotStatus> {
  const status: BotStatus = {
    token: Boolean(botToken()),
    secret: Boolean(process.env.TELEGRAM_WEBHOOK_SECRET),
    admins: adminIds().size,
    username: null,
    webhookUrl: null,
    pending: 0,
    lastError: null,
  };
  if (!status.token) return status;
  try {
    const [me, hook] = await Promise.all([getApi().getMe(), getApi().getWebhookInfo()]);
    status.username = me.username ?? null;
    status.webhookUrl = hook.url || null;
    status.pending = hook.pending_update_count;
    status.lastError = hook.last_error_message ?? null;
  } catch (error) {
    status.lastError = (error as Error)?.constructor?.name ?? 'Error';
  }
  return status;
}

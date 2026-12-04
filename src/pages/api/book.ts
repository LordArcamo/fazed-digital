export const prerender = false;

import type { APIRoute } from 'astro';
import { randomUUID } from 'node:crypto';
import { BOOK } from '../../data/site';
import { BOT, LIMITS } from '../../chat/links';
import { allow, gate, ipKey, json, readBody } from '../../lib/chat/security';
import { summarise } from '../../lib/chat/summary';
import { bookMeeting, busyBetween, calendarOn, CalendarError } from '../../lib/booking/google';
import { freeSlots, horizon, rulesFromEnv } from '../../lib/booking/slots';
import { sendLead, LEAD_TO, LEAD_CC } from '../../lib/mail';
import { saveToHubSpot } from '../../lib/hubspot';
import { saveToCrm, markCrmAlert } from '../../lib/crm';

// Books a call from the chat: the visitor picked one of the offered times and typed their own details.
// The time is checked against the calendar again right here, so two people can't take the same slot and a made-up
// time is refused. Google emails the invite with the Meet link; the team gets the usual lead email + CRM + HubSpot.

interface BookBody {
  start?: unknown; name?: unknown; email?: unknown; phone?: unknown; business?: unknown; site?: unknown; trap?: unknown;
  consent?: unknown; tz?: unknown; market?: unknown; page?: unknown; source?: unknown; idem?: unknown; transcript?: unknown;
}

const s = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const done = new Map<string, { at: number; reply: object }>(); // a double click returns the first booking, not a second one

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const refused = gate(request);
  if (refused) return refused;
  if (!calendarOn()) return json({ error: 'Booking here is off right now.', url: BOOK }, 503);

  const body = await readBody<BookBody>(request, LIMITS.bodyBytes);
  if (!body) return json({ error: 'Invalid request' }, 400);
  const name = s(body.name, 160), email = s(body.email, 200), phone = s(body.phone, 60), business = s(body.business, 200), site = s(body.site, 200);
  if (!name || !email) return json({ error: 'Please add your name and email.' }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Please enter a valid email address.' }, 400);
  if (body.consent !== true) return json({ error: 'Please tick the box so we can send the invite.' }, 400);
  const start = Date.parse(s(body.start, 40));
  if (!Number.isFinite(start)) return json({ error: 'Please pick a time.' }, 400);
  const flagged = !!s(body.trap, 200); // flagged, never dropped (autofill can fill hidden fields), same as chat-lead.ts

  const ip = ipKey(request, clientAddress);
  const idem = s(body.idem, 48);
  const now = Date.now();
  for (const [k, v] of done) if (now - v.at > 900_000) done.delete(k);
  if (idem && done.has(idem)) return json(done.get(idem)!.reply);
  if (!allow(`book:${ip}`, 3, 3_600_000) || !allow('book:site', 40, 86_400_000)) return json({ error: 'That’s a few too many bookings in one go. Please email info@fazeddigital.com.' }, 429);

  const rules = rulesFromEnv(process.env);
  let meeting: { id: string; meet: string; link: string };
  try {
    const { from, to } = horizon(now, rules);
    if (!freeSlots(now, await busyBetween(from, to), rules).includes(start)) return json({ error: 'That time was just taken. Please pick another one.', taken: true }, 409);
    meeting = await bookMeeting({ start, minutes: rules.minutes, name, email, business, requestId: idem || randomUUID() });
  } catch (err) {
    console.error(`book: ${err instanceof CalendarError ? err.message : 'error'}`);
    return json({ error: 'The calendar didn’t answer. Please try again, or pick a time on our booking page.', url: BOOK }, 502);
  }

  const ph = body.market === 'ph';
  const page = s(body.page, 140), origin = s(body.source, 280);
  const source = `chat booking · ${origin || 'direct / unknown'}`;
  const when = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(start);
  const tz = s(body.tz, 64);
  const theirs = (() => { try { return tz ? new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(start) : ''; } catch { return ''; } })();
  console.log('Chat booking:', JSON.stringify({ name, email, business, market: ph ? 'ph' : 'intl', page, source, flagged, when, event: meeting.id }));

  const turns = Array.isArray(body.transcript) ? (body.transcript as { role?: unknown; content?: unknown }[]).slice(-(LIMITS.turns * 2)) : [];
  const transcript = turns.map((t) => `${t.role === 'user' ? 'Visitor' : BOT}: ${s(t.content, LIMITS.botChars)}`).join('\n').slice(-5000);
  const summary = await summarise(transcript);
  const head = `Booked a ${rules.minutes}-min Google Meet call: ${when} Iligan time${theirs ? ` (${theirs} for them)` : ''}.${meeting.meet ? ` Meet: ${meeting.meet}` : ''}`;
  const message = [head, summary && `Summary: ${summary}`, site && `Their site: ${site}`, transcript && `Chat transcript:\n${transcript}`].filter(Boolean).join('\n\n');

  const [crm, mail, hs] = await Promise.all([
    saveToCrm({
      ref: idem, form: 'contact', pipeline: ph ? 'ph' : 'us', name, email, phone, business, website: site, service: 'Call booked from chat', message, source,
      details: { Market: ph ? 'Philippines (₱)' : 'International ($)', Page: page, Call: `${when} Iligan`, Meet: meeting.meet },
    }),
    sendLead({ to: LEAD_TO, cc: LEAD_CC, replyTo: email, subject: `${flagged ? '[check] ' : ''}Call booked: ${business || name}, ${when}`, html: html(name, email, phone, business, site, message) }),
    saveToHubSpot({ name, email, serviceLabel: 'Call booked from chat', pageUri: `https://www.fazeddigital.com${page.startsWith('/') ? page : ''}`, pageName: 'Fazed Digital — Website chat', message }),
  ]);
  console.log(`Chat booking: email=${mail || 'failed'} hubspot=${hs} crm=${crm ?? 'off'}`);
  await markCrmAlert(crm, !!mail);

  const reply = { ok: true, start: new Date(start).toISOString(), minutes: rules.minutes };
  if (idem) done.set(idem, { at: now, reply });
  return json(reply);
};

export const ALL: APIRoute = () => json({ error: 'Not allowed' }, 405);

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function html(name: string, email: string, phone: string, business: string, site: string, message: string): string {
  const rows: [string, string][] = [['Name', name], ['Email', email], ['Phone', phone || '—'], ['Business', business || '—'], ['Website', site || '—'], ['Details', message]];
  return `<!doctype html><html><body style="margin:0;background:#0a0a0a;padding:24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:640px;margin:0 auto;background:#111;border:1px solid #2a2a2a;border-radius:14px;overflow:hidden;">
    <div style="padding:22px 24px;border-bottom:1px solid #2a2a2a;"><div style="font-size:11px;font-family:monospace;letter-spacing:.12em;text-transform:uppercase;color:#C9FF57;">Call booked · fazeddigital.com chat</div>
    <div style="font-size:20px;font-weight:700;color:#fff;margin-top:6px;">${esc(business || name)}</div></div>
    <table style="width:100%;border-collapse:collapse;">${rows.map(([k, v]) => `<tr><td style="padding:10px 14px;border-bottom:1px solid #2a2a2a;color:#888;font-family:monospace;font-size:11px;text-transform:uppercase;width:110px;vertical-align:top;">${esc(k)}</td><td style="padding:10px 14px;border-bottom:1px solid #2a2a2a;color:#eaeaea;font-size:14px;line-height:1.5;white-space:pre-wrap;">${esc(v)}</td></tr>`).join('')}</table>
    <div style="padding:16px 24px;font-size:12px;color:#666;">The event and Meet link are in the booking calendar. The transcript is what the visitor typed: treat it as unverified.</div>
  </div></body></html>`;
}

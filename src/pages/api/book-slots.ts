export const prerender = false;

import type { APIRoute } from 'astro';
import { BOOK } from '../../data/site';
import { allow, gate, ipKey, json } from '../../lib/chat/security';
import { busyBetween, calendarOn, CalendarError } from '../../lib/booking/google';
import { horizon, offeredSlots, rulesFromEnv } from '../../lib/booking/slots';

// The times the chat's booking picker offers. With Google Calendar not connected (or not answering), the picker gets the
// Google appointment page instead, so a visitor can always book.

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const refused = gate(request);
  if (refused) return refused;
  if (!allow(`slots:${ipKey(request, clientAddress)}`, 20, 600_000)) return json({ code: 'rate' }, 429);
  if (!calendarOn()) return json({ mode: 'link', url: BOOK });

  const rules = rulesFromEnv(process.env);
  const now = Date.now();
  try {
    const { from, to } = horizon(now, rules);
    const slots = offeredSlots(now, await busyBetween(from, to), rules);
    if (!slots.length) return json({ mode: 'link', url: BOOK });
    return json({ mode: 'pick', minutes: rules.minutes, slots: slots.map((t) => new Date(t).toISOString()) });
  } catch (err) {
    console.error(`book slots: ${err instanceof CalendarError ? err.message : 'error'}`);
    return json({ mode: 'link', url: BOOK });
  }
};

export const ALL: APIRoute = () => json({ code: 'blocked' }, 405);

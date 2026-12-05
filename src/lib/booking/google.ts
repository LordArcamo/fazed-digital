// Google Calendar for the chat's call booking: read busy times, create the call with a Google Meet link.
// Off until these are set in Vercel (Settings -> Environment Variables) and the site is redeployed; the chat then
// sends people to the Google appointment page (BOOK in data/site.ts) instead. Made once by scripts/google-auth.mjs:
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET   the OAuth client (Google Cloud -> APIs & Services -> Credentials)
//   GOOGLE_REFRESH_TOKEN                     the calendar owner's consent (calendar.events + calendar.freebusy)
//   BOOKING_CALENDAR_ID                      optional, default "primary" (the signed-in account's calendar)
// Plain fetch to Google's REST API: no extra package. Tokens are never logged.

const env = (k: string) => String((import.meta.env as Record<string, string | undefined>)[k] ?? process.env[k] ?? '');
const CLIENT_ID = env('GOOGLE_CLIENT_ID');
const CLIENT_SECRET = env('GOOGLE_CLIENT_SECRET');
const REFRESH_TOKEN = env('GOOGLE_REFRESH_TOKEN');
export const CALENDAR = env('BOOKING_CALENDAR_ID') || 'primary';
const API = 'https://www.googleapis.com/calendar/v3';

export const calendarOn = () => !!(CLIENT_ID && CLIENT_SECRET && REFRESH_TOKEN);

export class CalendarError extends Error {
  constructor(public step: string, public status: number | string) { super(`google calendar ${step}: ${status}`); }
}

let access: { token: string; until: number } | null = null;
async function token(): Promise<string> {
  if (access && access.until > Date.now() + 60_000) return access.token;
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, refresh_token: REFRESH_TOKEN, grant_type: 'refresh_token' }),
    signal: AbortSignal.timeout(8000),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.access_token) throw new CalendarError('token', `${res.status} ${j.error ?? ''}`.trim()); // invalid_grant = consent revoked or expired
  access = { token: j.access_token, until: Date.now() + (Number(j.expires_in) || 3000) * 1000 };
  return access.token;
}

async function call(step: string, path: string, body: object): Promise<any> {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new CalendarError(step, `${res.status} ${j.error?.status ?? ''}`.trim());
  return j;
}

/** Busy spans (epoch ms) in the booking calendar between two times. */
export async function busyBetween(from: number, to: number): Promise<{ start: number; end: number }[]> {
  const j = await call('freebusy', '/freeBusy', { timeMin: new Date(from).toISOString(), timeMax: new Date(to).toISOString(), items: [{ id: CALENDAR }] });
  const cal = j.calendars?.[CALENDAR];
  if (!cal || cal.errors?.length) throw new CalendarError('freebusy', cal?.errors?.[0]?.reason ?? 'no calendar');
  return (cal.busy ?? []).map((b: { start: string; end: string }) => ({ start: Date.parse(b.start), end: Date.parse(b.end) }));
}

export interface Meeting { start: number; minutes: number; name: string; email: string; business: string; requestId: string }

/** Creates the call with a Meet link and emails the invite to the visitor (sendUpdates=all). */
export async function bookMeeting(m: Meeting): Promise<{ id: string; meet: string; link: string }> {
  const who = m.business || m.name;
  const j = await call('insert', `/calendars/${encodeURIComponent(CALENDAR)}/events?conferenceDataVersion=1&sendUpdates=all`, {
    summary: `Fazed Digital call · ${who}`.slice(0, 120),
    // The guest sees this: nothing internal goes here (the team gets the chat summary by email and in the CRM).
    description: [
      `Free ${m.minutes}-minute call with Fazed Digital, booked through the chat on fazeddigital.com.`,
      'Join with the Google Meet link in this invite. Have your website open if you have one.',
      'Need another time? Reply to this invite or email info@fazeddigital.com.',
    ].join('\n\n'),
    start: { dateTime: new Date(m.start).toISOString() },
    end: { dateTime: new Date(m.start + m.minutes * 60_000).toISOString() },
    attendees: [{ email: m.email, displayName: m.name.slice(0, 80) }],
    guestsCanModify: false,
    guestsCanInviteOthers: false,
    guestsCanSeeOtherGuests: false,
    reminders: { useDefault: true },
    conferenceData: { createRequest: { requestId: m.requestId, conferenceSolutionKey: { type: 'hangoutsMeet' } } },
    extendedProperties: { private: { source: 'fazed-chat' } },
  });
  const meet = j.hangoutLink ?? j.conferenceData?.entryPoints?.find((e: { entryPointType: string }) => e.entryPointType === 'video')?.uri ?? '';
  return { id: j.id, meet, link: j.htmlLink ?? '' };
}

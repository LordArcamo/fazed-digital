# Fazzy books calls (Google Calendar + Google Meet)

What it does: when a visitor wants a call (or taps **Book a free call**), Fazzy opens a time picker inside the chat.
The times are the real free times in the booking calendar. The visitor picks one and types their own name and email.
Then the site creates the event with a Google Meet link, Google emails them the invite, and the team gets the usual
lead email + CRM + HubSpot entry with the chat summary. The AI never picks or confirms a time itself.

Until Google is connected, the same button opens the existing Google appointment page (`BOOK` in `src/data/site.ts`),
so booking works from day one. It also falls back to that page if Google ever stops answering.

## Connect Google Calendar (once, about 10 minutes)

1. Google Cloud Console (signed in as the Workspace account whose calendar gets the calls): create a project
   ("Fazed site booking"), then **APIs & Services → Library → Google Calendar API → Enable**.
2. **OAuth consent screen**: User type **Internal** (Workspace only). With "External + Testing" Google expires the
   connection every 7 days. Name "Fazed Digital", your email as support and contact.
3. **Credentials → Create credentials → OAuth client ID → Desktop app**. Put the two values in this repo's
   `.env.local` yourself (it's gitignored; don't paste them in chat):
   ```
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   ```
4. Run `node scripts/google-auth.mjs`, sign in with the calendar account, and allow both calendar permissions.
   It saves `GOOGLE_REFRESH_TOKEN` into `.env.local` without printing it.
5. Add the three `GOOGLE_*` values to Vercel (Project → Settings → Environment Variables → Production) and redeploy.

Permissions asked: `calendar.freebusy` (busy/free only, never event details) and `calendar.events` (to create the call).

## Settings (optional, Vercel env vars, Iligan time)

| Var | Default | Meaning |
|---|---|---|
| `BOOKING_HOURS` | `06:00-08:00,09:00-12:00,13:00-17:00` | Bookable hours in Iligan time. 6-8am Iligan = 2-4pm Pacific / 5-7pm Eastern the day before (US winter time) |
| `BOOKING_DAYS` | `1-5` | Weekdays (0 = Sunday) |
| `BOOKING_MINUTES` | `30` | Call length |
| `BOOKING_NOTICE_HOURS` | `12` | Nothing sooner than this |
| `BOOKING_HORIZON_DAYS` | `14` | Nothing further out than this |
| `BOOKING_BUFFER_MINUTES` | `15` | Kept free around anything already in the calendar |
| `BOOKING_PER_DAY` | `3` | Most times offered on one day, one from each window in turn (0 = every free time) |
| `BOOKING_MAX_DAYS` | `4` | Most days offered (0 = every day up to the horizon) |
| `BOOKING_CALENDAR_ID` | `primary` | Another calendar's ID, if calls should land there |

## Safety

- The time is checked against the calendar again at the moment of booking, so a slot can't be taken twice and a
  made-up time is refused.
- Same gatekeeping as the chat: same-site browsers only, rate limits per visitor (3 bookings an hour) and 40 a day site-wide.
- The guest sees only a plain description. The chat transcript and summary go to the team only.

## Tests

- `node scripts/booking-test.mjs`: the slot maths (hours, lunch, weekdays, buffer, notice, horizon).
- `npm run chat:eval`: includes the booking cases (asks for a call, asks for a set time, Bisaya, automations).

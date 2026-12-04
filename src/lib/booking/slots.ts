// Which call times the chat can offer. Pure, so scripts/booking-test.mjs checks it with no Google account.
// Hours are Iligan time (Asia/Manila is UTC+8 all year, no daylight saving), so the maths needs no time-zone library.

export interface Busy { start: number; end: number } // epoch ms
export interface SlotRules {
  minutes: number;      // call length
  windows: [number, number][]; // bookable spans in Manila minutes after midnight, e.g. [[540, 720], [780, 1020]]
  days: number[];       // Manila weekdays, 0 = Sunday
  noticeHours: number;  // nothing sooner than this
  horizonDays: number;  // nothing later than this
  bufferMinutes: number; // kept free either side of anything already in the calendar
  max: number;          // most slots returned
}

const OFFSET = 8 * 3_600_000;
const MIN = 60_000;

/** "09:00-12:00,13:00-17:00" -> [[540, 720], [780, 1020]]. Bad parts are skipped. */
export function parseWindows(spec: string): [number, number][] {
  const out: [number, number][] = [];
  for (const part of spec.split(',')) {
    const m = part.trim().match(/^(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})$/);
    if (!m) continue;
    const a = +m[1] * 60 + +m[2], b = +m[3] * 60 + +m[4];
    if (a < b && b <= 1440) out.push([a, b]);
  }
  return out;
}

/** "1-5" or "1,2,3,4,5,6" -> weekday numbers. */
export function parseDays(spec: string): number[] {
  const m = spec.trim().match(/^([0-6])-([0-6])$/);
  if (m) return Array.from({ length: +m[2] - +m[1] + 1 }, (_, i) => +m[1] + i);
  return spec.split(',').map((d) => d.trim()).filter((d) => /^[0-6]$/.test(d)).map(Number);
}

export function rulesFromEnv(env: Record<string, string | undefined>): SlotRules {
  const n = (v: string | undefined, d: number, lo: number, hi: number) => { const x = Number(v); return Number.isFinite(x) && x >= lo && x <= hi ? x : d; };
  const windows = parseWindows(env.BOOKING_HOURS ?? '');
  const days = parseDays(env.BOOKING_DAYS ?? '');
  return {
    minutes: n(env.BOOKING_MINUTES, 30, 15, 120),
    windows: windows.length ? windows : [[360, 480], [540, 720], [780, 1020]], // 6-8am (US afternoons/evenings), 9am-12pm, 1-5pm Iligan
    days: days.length ? days : [1, 2, 3, 4, 5],
    noticeHours: n(env.BOOKING_NOTICE_HOURS, 12, 1, 168),
    horizonDays: n(env.BOOKING_HORIZON_DAYS, 14, 1, 60),
    bufferMinutes: n(env.BOOKING_BUFFER_MINUTES, 15, 0, 120),
    max: 200,
  };
}

/** The window the calendar needs to be read for. */
export function horizon(now: number, r: SlotRules): { from: number; to: number } {
  return { from: now, to: now + (r.horizonDays + 1) * 86_400_000 };
}

/** Free start times (epoch ms), earliest first, on the half hour (or the call length if shorter). */
export function freeSlots(now: number, busy: Busy[], r: SlotRules): number[] {
  const step = Math.min(30, r.minutes) * MIN;
  const earliest = now + r.noticeHours * 3_600_000;
  const latest = now + r.horizonDays * 86_400_000;
  const pad = r.bufferMinutes * MIN;
  const blocked = busy.map((b) => ({ start: b.start - pad, end: b.end + pad }));
  const out: number[] = [];
  const local = new Date(now + OFFSET);
  const day0 = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - OFFSET; // Manila midnight, as epoch ms
  for (let d = 0; d <= r.horizonDays && out.length < r.max; d++) {
    const midnight = day0 + d * 86_400_000;
    if (!r.days.includes(new Date(midnight + OFFSET).getUTCDay())) continue;
    for (const [a, b] of r.windows) {
      for (let t = midnight + a * MIN; t + r.minutes * MIN <= midnight + b * MIN; t += step) {
        if (t < earliest || t > latest) continue;
        const end = t + r.minutes * MIN;
        if (blocked.some((x) => t < x.end && end > x.start)) continue;
        out.push(t);
        if (out.length >= r.max) return out;
      }
    }
  }
  return out;
}

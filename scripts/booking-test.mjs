// node scripts/booking-test.mjs : checks the slot maths (no Google account, no network).
import assert from 'node:assert/strict';
import { freeSlots, offeredSlots, parseWindows, parseDays, rulesFromEnv } from '../src/lib/booking/slots.ts';

const H = 3_600_000;
const r = rulesFromEnv({});
assert.deepEqual(parseWindows('09:00-12:00, 13:00-17:00,bad,18:00-17:00'), [[540, 720], [780, 1020]]);
assert.deepEqual(parseDays('1-5'), [1, 2, 3, 4, 5]);
assert.deepEqual(parseDays('1,3,6'), [1, 3, 6]);
assert.deepEqual(parseDays(''), []);

// Mon 7 Dec 2026 00:00 Manila = Sun 6 Dec 16:00 UTC
const monMidnight = Date.UTC(2026, 11, 6, 16);
const at = (ms) => new Date(ms + 8 * H).toISOString().slice(0, 16).replace('T', ' ');

// Now = Sun 6 Dec 10:00 Manila: 12h notice -> first slot Mon 9:00 Manila
let s = freeSlots(monMidnight - 14 * H, [], r);
assert.equal(at(s[0]), '2026-12-07 06:00', 'early US-friendly slot');
assert.ok(s.map(at).includes('2026-12-07 07:30') && !s.map(at).includes('2026-12-07 08:00') && !s.map(at).includes('2026-12-07 08:30'), '6-8am window, then a gap to 9');
assert.ok(s.map(at).includes('2026-12-07 09:00'));
assert.ok(!s.map(at).includes('2026-12-07 12:00'), 'lunch hour is skipped');
assert.ok(s.map(at).includes('2026-12-07 16:30'), 'last 30-min slot of the day');
assert.ok(!s.map(at).includes('2026-12-07 17:00'));
assert.ok(s.every((t) => { const d = new Date(t + 8 * H).getUTCDay(); return d >= 1 && d <= 5; }), 'weekdays only');

// A meeting Mon 10:00-11:00 Manila blocks 9:30 to 11:00 starts (15 min buffer)
const busy = [{ start: monMidnight + 10 * H, end: monMidnight + 11 * H }];
s = freeSlots(monMidnight - 14 * H, busy, r).map(at);
for (const ok of ['09:00', '11:30']) assert.ok(s.includes(`2026-12-07 ${ok}`), `${ok} is free`);
for (const no of ['09:30', '10:00', '10:30', '11:00']) assert.ok(!s.includes(`2026-12-07 ${no}`), `${no} is blocked`);

// Horizon: nothing past 14 days; max respected
s = freeSlots(monMidnight - 14 * H, [], { ...r, max: 5 });
assert.equal(s.length, 5);
s = freeSlots(monMidnight - 14 * H, [], r);
assert.ok(s.every((t) => t <= monMidnight - 14 * H + 14 * 24 * H));
// Offered: at most 3 a day, one from each window, on at most 4 days, always free, same picks on a refresh
const o = offeredSlots(monMidnight - 14 * H, busy, r);
const perDay = new Map();
for (const t of o) { const k = at(t).slice(0, 10); perDay.set(k, (perDay.get(k) ?? 0) + 1); }
assert.ok(perDay.size <= 4 && [...perDay.values()].every((n) => n <= 3), 'short list');
assert.equal(perDay.size, 4);
const free = new Set(freeSlots(monMidnight - 14 * H, busy, r));
assert.ok(o.every((t) => free.has(t)), 'only free times');
const mon = o.filter((t) => at(t).startsWith('2026-12-07')).map((t) => +at(t).slice(11, 13));
assert.ok(mon.some((h) => h < 8) && mon.some((h) => h >= 9 && h < 12) && mon.some((h) => h >= 13), 'one per window: ' + mon);
assert.deepEqual(offeredSlots(monMidnight - 14 * H + 60_000, busy, r), o, 'same times a minute later');
assert.equal(offeredSlots(monMidnight - 14 * H, [], { ...r, perDay: 0, maxDays: 0 }).length, freeSlots(monMidnight - 14 * H, [], r).length, '0 turns it off');
console.log(`offered: ${o.map(at).join(', ')}`);
console.log(`booking slots: ok (${freeSlots(monMidnight - 14 * H, [], r).length} free slots in the default 2 weeks)`);

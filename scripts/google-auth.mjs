// One-time: connect the chat's call booking to a Google Calendar. Run on your own Mac:
//   node scripts/google-auth.mjs
// Needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local (an OAuth client of type "Desktop app"; see
// docs/chat-booking.md). Opens Google's consent page; sign in with the calendar the calls should land in. The refresh
// token is written into .env.local (gitignored) and never printed. Then copy the three GOOGLE_* values into Vercel.
// Scopes: calendar.freebusy (read busy times only, no event details) + calendar.events (create the call).
import { createServer } from 'node:http';
import { randomBytes, createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFile } from 'node:child_process';

const FILE = '.env.local';
const text = existsSync(FILE) ? readFileSync(FILE, 'utf8') : '';
const get = (k) => text.match(new RegExp(`^${k}=(.*)$`, 'm'))?.[1].trim().replace(/^["']|["']$/g, '') ?? process.env[k] ?? '';
const id = get('GOOGLE_CLIENT_ID'), secret = get('GOOGLE_CLIENT_SECRET');
if (!id || !secret) { console.error(`Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to ${FILE} first (see docs/chat-booking.md).`); process.exit(1); }

const SCOPES = ['openid', 'email', 'https://www.googleapis.com/auth/calendar.freebusy', 'https://www.googleapis.com/auth/calendar.events'];
const verifier = randomBytes(32).toString('base64url');
const state = randomBytes(16).toString('base64url');

const server = createServer(async (req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  if (u.pathname !== '/callback') { res.writeHead(404).end(); return; }
  const done = (msg, code = 0) => { res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }).end(msg); server.close(); console.log(msg); process.exitCode = code; };
  if (u.searchParams.get('state') !== state) return done('State did not match. Run the script again.', 1);
  if (!u.searchParams.get('code')) return done(`Google said: ${u.searchParams.get('error') ?? 'no code'}`, 1);
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code: u.searchParams.get('code'), client_id: id, client_secret: secret, code_verifier: verifier, grant_type: 'authorization_code', redirect_uri: redirect }),
  });
  const j = await r.json();
  if (!j.refresh_token) return done(`No refresh token (${j.error ?? r.status}). Remove the app's access at myaccount.google.com/permissions and run again.`, 1);
  const granted = String(j.scope ?? '');
  if (!granted.includes('calendar.events') || !granted.includes('calendar.freebusy')) return done('Calendar access was not ticked on the consent page. Run again and allow both calendar permissions.', 1);
  const who = j.id_token ? JSON.parse(Buffer.from(j.id_token.split('.')[1], 'base64url').toString()).email : 'your account';
  const line = `GOOGLE_REFRESH_TOKEN=${j.refresh_token}`;
  const now = existsSync(FILE) ? readFileSync(FILE, 'utf8') : '';
  writeFileSync(FILE, /^GOOGLE_REFRESH_TOKEN=.*$/m.test(now) ? now.replace(/^GOOGLE_REFRESH_TOKEN=.*$/m, line) : `${now.replace(/\n?$/, '\n')}${line}\n`, { mode: 0o600 });
  done(`Connected: calls will be booked in ${who}'s calendar. GOOGLE_REFRESH_TOKEN saved to ${FILE} (not printed). You can close this tab.`);
});

let redirect = '';
server.listen(0, '127.0.0.1', () => {
  redirect = `http://127.0.0.1:${server.address().port}/callback`;
  const url = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
    client_id: id, redirect_uri: redirect, response_type: 'code', scope: SCOPES.join(' '), access_type: 'offline', prompt: 'consent',
    state, code_challenge: createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256',
  })}`;
  console.log('Opening Google sign-in. Sign in with the account whose calendar should get the calls.');
  execFile('open', [url], (e) => { if (e) console.log(`Open this link yourself:\n${url}`); });
});

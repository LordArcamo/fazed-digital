/**
 * check-rankpilot.mjs — QA for Rankpilot articles on the LIVE site (run by the daily cloud routine).
 * For each src/data/rankpilot/*.json received in the last N hours (or --all):
 *   · the live page answers 200 and shows the title
 *   · every article image is served from our domain (/_vercel/image) and loads as an image
 *   · no raw r2.dev / remote <img> left, no "Table of Contents" block, every #anchor link has a target
 *   · tables have a <thead>, internal links carry no nofollow / target=_blank, no apex host
 *   · every $ / ₱ amount in the text exists in src/data (proof.ts, services.ts…) — anything else may be invented
 * Also warns when no article arrived in the window (the webhook may have failed).
 * Usage: node scripts/check-rankpilot.mjs [--all] [--hours 30] [--base https://www.fazeddigital.com]
 * Exit 1 when any FAIL; WARN lines alone exit 0. Prints a JSON summary last.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const ALL = args.includes('--all');
const HOURS = Number(opt('--hours', 30));
const BASE = opt('--base', 'https://www.fazeddigital.com').replace(/\/$/, '');
const DIR = join(ROOT, 'src/data/rankpilot');

const files = existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith('.json')) : [];
const posts = files.map((f) => JSON.parse(readFileSync(join(DIR, f), 'utf8')));
const since = Date.now() - HOURS * 3600e3;
const pick = ALL ? posts : posts.filter((p) => +new Date(p.receivedAt) >= since);

// every money amount we really publish lives somewhere in src/data
const dataText = readdirSync(join(ROOT, 'src/data')).filter((f) => /\.(ts|json)$/.test(f))
  .map((f) => readFileSync(join(ROOT, 'src/data', f), 'utf8')).join('\n');
const norm = (s) => s.replace(/[\s,]/g, '').replace(/\.00\b/, '').toLowerCase();
const known = new Set([...dataText.matchAll(/[$₱]\s?\d[\d,]*(?:\.\d+)?k?/gi)].map((m) => norm(m[0])));

const out = [];
const log = (lvl, slug, msg) => { out.push({ lvl, slug, msg }); console.log(`${lvl.padEnd(4)} ${slug}: ${msg}`); };

async function get(url, timeout = 20000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), timeout);
  try { const r = await fetch(url, { signal: ctl.signal, redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (fazed-rankpilot-check)' } }); return { status: r.status, type: r.headers.get('content-type') ?? '', body: r.headers.get('content-type')?.startsWith('text/') ? await r.text() : (await r.arrayBuffer(), '') }; }
  catch (e) { return { status: 0, type: '', body: '', error: String(e.message ?? e) }; }
  finally { clearTimeout(t); }
}

if (!pick.length) log('WARN', '-', ALL ? 'no Rankpilot articles in src/data/rankpilot' : `no Rankpilot article received in the last ${HOURS} h: check Rankpilot's Content page for a failed publish or an unticked publishing day`);

for (const p of pick) {
  const url = `${BASE}/blog/${p.slug}`;
  const page = await get(url);
  if (page.status !== 200) { log('FAIL', p.slug, `live page ${url} answered ${page.status || page.error} (a deploy may still be building, or the build failed)`); continue; }
  const html = page.body;
  const prose = html.slice(html.indexOf('class="prose'), html.indexOf('class="author'));
  if (!html.includes(p.title.replace(/&/g, '&amp;')) && !html.includes(p.title)) log('WARN', p.slug, 'title not found on the live page');

  const imgs = [...prose.matchAll(/<img\s[^>]*src="([^"]+)"/gi)].map((m) => m[1].replace(/&amp;/g, '&'));
  for (const src of imgs) {
    if (!src.startsWith('/_vercel/image')) { log('FAIL', p.slug, `image not served from our domain: ${src.slice(0, 90)}`); continue; }
    const r = await get(BASE + src);
    if (r.status !== 200 || !r.type.startsWith('image/')) log('FAIL', p.slug, `image does not load (${r.status || r.error} ${r.type}): ${decodeURIComponent(src).slice(0, 110)}`);
  }
  if (/r2\.dev/.test(prose.replace(/\/_vercel\/image\?url=[^"\s]+/g, ''))) log('FAIL', p.slug, 'a raw r2.dev address is still in the article');
  if (/<h2[^>]*>\s*Table of Contents/i.test(prose)) log('FAIL', p.slug, 'Rankpilot\'s own Table of Contents is still showing');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of prose.matchAll(/href="#([^"]+)"/g)) if (!ids.has(m[1])) log('FAIL', p.slug, `link to #${m[1]} goes nowhere`);
  const tables = (prose.match(/<table/gi) ?? []).length, heads = (prose.match(/<thead/gi) ?? []).length;
  if (tables !== heads) log('WARN', p.slug, `${tables - heads} table(s) without a header row: check how they look on a phone`);
  for (const m of prose.matchAll(/<a\s[^>]*href="(\/[^"]*)"[^>]*>/gi)) if (/nofollow|target="_blank"/.test(m[0])) log('FAIL', p.slug, `internal link ${m[1]} has nofollow or opens a new tab`);
  if (/https?:\/\/fazeddigital\.com/i.test(prose)) log('FAIL', p.slug, 'apex fazeddigital.com link (must be www)');
  if (/<iframe|<script/i.test(prose)) log('WARN', p.slug, 'an embed or script survived cleaning');

  const text = p.content.replace(/<[^>]+>/g, ' ');
  const money = [...new Set([...text.matchAll(/[$₱]\s?\d[\d,]*(?:\.\d+)?k?/gi)].map((m) => m[0]))];
  const unknown = money.filter((m) => !known.has(norm(m)));
  if (unknown.length) log('WARN', p.slug, `amounts not found in src/data (may be invented or a market range): ${unknown.join(', ')}`);
  log('OK', p.slug, `${url} · ${imgs.length} image(s) · ${tables} table(s) · ${money.length} amount(s) checked`);
}

const fails = out.filter((o) => o.lvl === 'FAIL').length, warns = out.filter((o) => o.lvl === 'WARN').length;
console.log(JSON.stringify({ checked: pick.length, fails, warns }));
process.exit(fails ? 1 : 0);

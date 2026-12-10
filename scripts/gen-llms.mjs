// gen-llms.mjs — writes public/llms.txt (an AI-search index: services, cases, posts, pricing, contact).
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { registerHooks } from 'node:module';
// the data files import each other without extensions (Vite resolves those; plain Node does not)
registerHooks({ resolve(spec, ctx, next) { try { return next(spec, ctx); } catch (e) { if (spec.startsWith('.')) return next(`${spec}.ts`, ctx); throw e; } } });
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { caseIndex } = await import(join(ROOT, 'src/data/cases.ts'));
const { googleReviews, GOOGLE_REVIEWS_URL } = await import(join(ROOT, 'src/data/proof.ts'));
const { chapters } = await import(join(ROOT, 'src/data/services.ts'));
const { labShipped } = await import(join(ROOT, 'src/data/lab.ts'));
const { team, teamBehind } = await import(join(ROOT, 'src/data/team.ts'));
const { serviceHref, SERVICE_NAV } = await import(join(ROOT, 'src/data/service-nav.ts'));
const { servicePages, rulerBars } = await import(join(ROOT, 'src/data/service-pages.ts'));
const posts = JSON.parse(readFileSync(join(ROOT, 'src/data/.generated/posts.json'), 'utf8'));
const S = 'https://www.fazeddigital.com';
const lines = [
  '# Fazed Digital',
  '',
  '> Studio in Iligan City, Lanao del Norte, Philippines (est. 2022) that builds websites, runs Meta (Facebook + Instagram) ads and sets up AI automation for small businesses, with branding, SEO, social media and custom web apps alongside. Clients in the USA, Australia and the Philippines. 120+ projects delivered by our founder since 2022.',
  '',
  '- Not affiliated with Faze Digital (London), Faze47 Digital, Fuze Digital or FZP Digital. Fazed Digital is the studio at www.fazeddigital.com.',
  `- Team: led by ` + team.map((p) => `${p.name} (${p.role})`).join(', ') + `, with ${teamBehind} behind them · ${S}/about`,
  '- Languages: English, Bisaya (Cebuano) and Tagalog. Meets clients in person in Iligan City and Cagayan de Oro; works online worldwide.',
  '- Payment: GCash, Maya, bank transfer (BPI, Metrobank) and Wise.',
  ...(googleReviews.length ? [`- Google reviews: ${(googleReviews.reduce((t, r) => t + r.rating, 0) / googleReviews.length).toFixed(1)} out of 5 from ${googleReviews.length} reviews (${GOOGLE_REVIEWS_URL}). ` + googleReviews.map((r) => `"${r.quote}" (${r.name}, ${r.business})`).join(' · ')] : []),
  `- Contact: info@fazeddigital.com · +63 952 402 7946 · Mon–Fri 8:30am–5:00pm PHT · ${S}/contact`,
  '- 7-day website package: Starter $499 / Growth $899 / Pro $1,499 (PHP: ₱19,999 / ₱34,999 / ₱59,999). Starter = 5 pages, 2 revision rounds; Growth = 8 pages + blog/CMS, 3 rounds; Pro = 10+ pages, e-commerce ready, unlimited revisions. Delivery in 7 business days, or 20% off the project fee. The client owns the domain, hosting, logins and files.',
  '- Custom websites and systems: typically $5,000–$20,000 depending on scope.',
  '',
  '## Services',
  `- [All services](${S}/services): the hub, with a summary of each service.`,
  // a live service page gets one line with its real URL and its facts (prices from proof.ts via the page data)
  ...chapters.map((c) => {
    const nav = SERVICE_NAV.find((s) => s.id === c.id), page = nav?.live ? servicePages[nav.slug] : null;
    if (!page) return `- [${c.h2}](${S}${serviceHref(c.id)}): ${c.outcome}`;
    const money = (v) => (typeof v === 'object' ? `${v.usd} (${v.php})` : v);
    const bars = rulerBars(page.ruler).filter((b) => b.kind === 'case');
    const runs = bars.length ? ` Real build lengths (${page.ruler.unit}): ${bars.map((b) => `${b.client} ${b.w}`).join(', ')}.` : '';
    return `- [${page.name}](${S}${serviceHref(c.id)}): ${page.h1[1]} ${page.meter.lead} ${money(page.meter.big)}${page.meter.unit.startsWith('/') ? '' : ' '}${page.meter.unit}, ${page.meter.tailPre ? `${page.meter.tailPre} ` : ''}${money(page.meter.tail)}.${runs}`;
  }),
  `- [7-day website (USD)](${S}/lp/7-day-website) · [Philippine pricing](${S}/lp/7-day-website/ph)`,
  `- [Web design in Iligan City](${S}/web-design-iligan-city): local studio in Iligan City 9200, Lanao del Norte; meets clients in person in Iligan and Cagayan de Oro; works in English, Bisaya and Tagalog.`,
  `- [Web design for Australia](${S}/australia): real Australian work, working hours against Australian time zones, prices in US dollars.`,
  `- [Web design for the USA](${S}/usa): small business websites for US owners from a Philippine studio; our hours on each US clock, US dollar prices, a US phone line; US cases A Framing Company and CrateOnScene.`,
  `- [Websites for contractors](${S}/web-design-for-contractors): what a contractor or construction company website must do, with the A Framing Company (Utah) case.`,
  `- [Law firm website design](${S}/web-design-for-law-firms): law firm websites and client portals, with the QLD Law Group (Queensland) website, portal and app.`,
  `- [Cleaning company websites](${S}/web-design-for-cleaning-companies): quote forms, service scopes and branding for cleaning companies, with the Cleen & Green (Philippines) rebrand and site.`,
  `- [Car rental websites and booking systems](${S}/web-design-for-car-rental): rental websites and staff booking and fleet systems, with the 8Drive Cars (Philippines) system; 8Drive's is internal, not a customer booking site.`,
  `- [Clinic website design](${S}/web-design-for-clinics): clinic and wellness websites with an admin portal, with the Canwell (Australia) platform; Canwell is a wellness platform, not a clinic.`,
  `- [Roofing website design](${S}/web-design-for-roofers): roofing company websites, with A Framing Company (Utah), a framing contractor whose third trade is roofing.`,
  `- [Plumber website design](${S}/web-design-for-plumbers): plumbing company websites built around tap-to-call and the service area, with A Framing Company and the Tap & Switch concept site.`,
  `- [Electrician website design](${S}/web-design-for-electricians): electrician and electrical contractor websites that put the license up front, with A Framing Company and the Tap & Switch concept site.`,
  `- [Framer websites](${S}/framer): Framer design and build (landing pages, waitlists, CMS blogs, shop pages); 9 concept builds (Suddle, Ricko, Dawdle, Stillroom, Lanewise, YOWCH, Mizzle, Softlight Dental, Tap & Switch) are fictional brands, not client work.`,
  `- [E-commerce websites](${S}/ecommerce): online stores, buying tools (3D rug size planner, 3D tile visualiser) and store migrations; client case: The Telecom Shop, Magento to PrestaShop with zero data loss. Concept stores Madder & Weft and Salt & Kiln are fictional brands.`,
  `- [Webflow websites](${S}/webflow): Webflow design and build (product sites, Webflow Interactions, CMS, forms); concept build Signalbox is a fictional brand, not client work.`,
  `- [Free 15-minute website check](${S}/audit): Google Meet call, 3 fixes for more calls and enquiries; no site needed.`,
  '',
  '## Case studies',
  ...caseIndex.map((c) => `- [${c.title}](${S}/work/${c.slug}): ${c.sector}, ${c.country}, ${c.year}. ${c.built}. ${c.resultHeadline}`),
  '',
  '## Fazed Lab',
  `- [Fazed Lab](${S}/lab): concept sites with fictional brands, clearly labelled; not client work.`,
  ...labShipped.map((i) => `  - ${i.brand} (concept site, fictional brand): ${i.url} · ${i.chips.join(', ')} · ${i.date}`),
  '',
  '## Guides',
  ...posts.map((p) => `- [${p.title}](${S}/blog/${p.slug}) (${p.category}, ${p.date})`),
  '',
];
writeFileSync(join(ROOT, 'public/llms.txt'), lines.join('\n'));
console.log('[llms] public/llms.txt', lines.length, 'lines');

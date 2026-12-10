# Trade pages copy index

The Wordsmith · 10 Dec 2026 · copyStatus: draft. Ledger: facts.md. Prices use placeholders {starter} {growth} {pro} {page} {care} {customRange}; meta descriptions carry the literal $499 (≤155 chars).

## Keyword map
| Page | URL | Primary | Secondary |
|---|---|---|---|
| usa.md | /usa | affordable web design for small business USA | outsource web design Philippines, offshore web design company (in the Related anchor and FAQ wording; not stuffed) |
| contractors.md | /web-design-for-contractors | website for contractors | construction company website, framing contractor website |
| law-firms.md | /web-design-for-law-firms | law firm website design | lawyer website, law firm client portal |

## Internal-link map
- usa: /lp/7-day-website, /audit, /work/01, /blog/small-business-website-cost-us, /blog/time-difference-philippines-usa-web-projects, /blog/outsource-web-development-philippines
- contractors: /lp/7-day-website, /audit, /work/01, /blog/website-design-general-contractors, /blog/wordpress-vs-custom-build, /services/web-design
- law-firms: /lp/7-day-website, /audit, /work/08, /blog/law-firm-websites-australia, /blog/wordpress-vs-custom-build, /services/web-design

## TBC list
No [TBC] placeholders in the copy. Owner to confirm (see report): the Eastern-time conversion line; "we take 15 seven-day builds a month" on /usa; "reaches our team in Iligan City" for the US phone line; PWA described as "installable web app" for case 03.

## Lint (final)
`copy-lint.mjs usa.md contractors.md law-firms.md --forbid "<list in facts.md>" --max-h1-line 14 --max-heading 32`: 0 FAIL, 6 WARN.
- "5 rhetorical questions" x3: those are the FAQ questions real buyers type; they are headings, not rhetoric.
- Shared CTA label x3: one CTA site-wide on purpose ("Book my free 15-minute website check", same as /australia); not a content duplicate.
- Primary keywords are 44, 25 and 21 characters, so H1 line 1 is the search itself. H1 is written as two lines plus a tagline line.
- Grep check: no sentence of 5+ words shared with src/pages/australia.astro or across the three files (other than the CTA label).

## Self-scores (Specific / Human / Findable / Convincing / True)
- usa: 4 / 4 / 4 / 4 / 5
- contractors: 4 / 4 / 4 / 4 / 5
- law-firms: 4 / 4 / 4 / 4 / 5

---
# Batch 2 (10 Dec 2026)

## Keyword map
| Page | URL | Primary | Secondary |
|---|---|---|---|
| cleaning.md | /web-design-for-cleaning-companies | cleaning company website | cleaning business website design (used in lead), house cleaning website |
| car-rental.md | /web-design-for-car-rental | car rental website with booking | car rental booking system, fleet management software |
| clinics.md | /web-design-for-clinics | clinic website design | wellness website, health practice website with admin portal |

## Internal-link map
- cleaning: /lp/7-day-website, /audit, /work/02, /services/branding, /blog/website-for-cleaning-business, /blog/cleaning-business-branding-philippines
- car-rental: /lp/7-day-website, /audit, /work/06, /services/web-app-development, /blog/car-rental-booking-system-philippines, /blog/online-booking-system-philippines
- clinics: /lp/7-day-website, /audit, /work/05, /services/web-app-development, /services/web-design, /blog/ux-mistakes-killing-conversions

## Builder notes
- car-rental and clinics use `price.plans: 'law'` (practice site + custom range line); cleaning uses 'seven'. Their custom lines: 8Drive 10 weeks; Canwell 8 weeks.
- car-rental case: no liveUrl link; the body says it is internal.
- Each page's H1 is two lines: line 1 = main search, line 2 = the Tagline.

## Lint (final)
`copy-lint.mjs` on the 3 new + 3 batch-1 files: 0 FAIL. WARNs: rhetorical FAQ headings, shared CTA label (intended).
Self-scores (S/H/F/C/T): cleaning 4/4/4/4/5; car-rental 4/4/4/4/5; clinics 4/4/4/4/5.

---
# Batch 3 (10 Dec 2026)

## Keyword map
| Page | URL | Primary | Secondary |
|---|---|---|---|
| roofers.md | /web-design-for-roofers | roofing website design | roofer website, roofing company website |
| plumbers.md | /web-design-for-plumbers | plumber website design | plumbing website, plumbing company websites |
| electricians.md | /web-design-for-electricians | electrician website design | electrical contractor website, electrician website |

## Internal-link map
- roofers: /lp/7-day-website, /audit, /work/01, /web-design-for-contractors, /blog/local-seo-small-business-guide, /services/web-design
- plumbers: /lp/7-day-website, /audit, /work/01, /framer, /blog/tradie-websites-australia, /blog/contact-page-design
- electricians: /lp/7-day-website, /audit, /work/01, /framer, /blog/get-more-google-reviews

## Builder notes
- plumbers and electricians: cases = [01 client case first, then { slug: '', concept: 'tapswitch' }]; the concept body is the 1-2 sentence "concept" block; `price.plans: 'seven'`.
- roofers: single case 01. Files use the md "Ghost:" line for the hero ghost button. Meta descriptions use literal $499 (146-150 chars); swap for {starter} in the data file.

## Lint (final)
`copy-lint.mjs` on all 9 trade page files, --forbid from facts.md plus batch-3 items, --max-h1-line 14 --max-heading 32: 0 FAIL on pages. WARNs: rhetorical FAQ headings, shared CTA label (intended). No 5+ word sentence shared with src/data/trade-pages.ts.
Self-scores (S/H/F/C/T): roofers 4/4/4/4/5; plumbers 4/4/4/4/5; electricians 4/4/4/4/5.

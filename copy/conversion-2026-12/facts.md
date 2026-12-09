# Fact ledger: Fazed Digital conversion copy (Dec 2026)

Built 2026-12-02 for the 7-day LP rebuild (branch `lp-convert`), then the automations and social pages. Every factual sentence in the new copy must trace to a line here. Sources are the repo's data files, which are the only place facts may live (CLAUDE.md "Proof").

## Business
- Name: Fazed Digital — source: `src/data/site.ts`
- Based in Iligan City, Lanao del Norte, Philippines; no street address — source: `site.ts` NAP (owner-confirmed 2026-10-19)
- In business since 2022 — source: `proof.ts` stats ("Iligan City-based since 2022")
- Hours: Mon–Fri 8:30am–5:00pm PHT — source: `site.ts` NAP.hours
- Phone PH +63 952 402 7946; US +1 302-405-2423 (shown outside PH) — source: `site.ts`
- Founder: Lord Arcamo; a small team (count from `team.ts`) — source: `team.ts`, `proof.ts` stats
- Countries served: USA, Australia, Philippines — source: `cases.ts` via `proof.ts`

## Proof
- 120+ projects (websites, brands and systems) delivered by our founder since 2022 — source: `proof.ts` stats, owner-confirmed 2026-10-19. Say "by our founder", never "by Fazed Digital".
- Dotted Studios (Iligan City): live one week after the build started, built from their own Figma design, launched at dottedstudios.com, Oct 2026 — source: `Lp.astro` work list / `cases.ts` 09
- A Framing Company (Utah, USA): WordPress site built around their completed projects; their team updates it without code — source: `cases.ts` 01
- Cleen & Green (Philippines): full rebrand plus a franchise page that opened a channel they couldn't use before — source: `cases.ts` 02, `proof.ts` results
- The Telecom Shop (Australia): Magento to PrestaShop, zero data loss — source: `proof.ts` results
- CrateOnScene (USA): idea to live platform in 5 weeks — source: `proof.ts` results
- Own social channels (owner-confirmed 2026-12-02, Facebook tile play counts read 2026-12-02, rounded by Facebook): Verdi3D 1.2K followers, 10 reels, top 323K plays, ≈446K total; Glowup Diary 3.9K followers, 18 reels, top 603K plays, ≈984K total; ≈1.43M plays combined — source: memory `project_own_social_channels`; must be added to `proof.ts` before a page uses it. Always "our own channels", never client results. Say "plays".

## 7-day website offer
- Live in 7 business days; Day 1 needs the brief, logo, photos and text; feedback within 24 hours at each review — source: `lp.ts` FAQ + process
- If we miss the 7 days on our side: 20% off the project fee — source: `lp.ts` FAQ
- Prices USD: Starter $499 (5 pages, 2 revision rounds), Growth $899 (8 pages, blog + CMS, 3 rounds), Pro $1,499 (10+ pages, e-commerce ready, unlimited revisions); extra page $79; care $99/month — source: `proof.ts` prices, `lp.ts` lpPlans
- Prices PHP: Starter ₱19,999, Growth ₱34,999, Pro ₱59,999; extra page ₱2,500; care ₱3,500/month — source: `proof.ts`
- Founding rate (PH, while `FOUNDING_PH.on`): Starter ₱14,999 for our first 5 clients, secured with a refundable deposit; nothing asked in return — source: `offers.ts`
- No payment until the quote is approved; deposit refundable if they change their mind before work starts — source: `lp.ts` FAQ
- The domain, the site and the content are theirs; no lock-in contract — source: `lp.ts` FAQ
- The client's domain is registered in the client's name — source: owner, 2026-12-02 ("yes domain is in their name")
- "When it launches, the domain, hosting, logins and files are yours. No lock-in." — source: `services.ts` web chapter
- Maya publicly warned users about fake Facebook sellers (Jul 2023) — source: Interaksyon, cited in reports/Fazed conversion copywriting research.md (general context, not a Fazed claim)
- Payment PH: GCash, Maya, BPI, Metrobank, Wise. USD: Wise or bank transfer — source: `lp.ts` FAQ
- A real person replies within one business day (Mon–Fri) — source: `lp.ts` FAQ, `LpForm.astro`
- Cap: 15 seven-day builds a month, max — source: `proof.ts` capsCopy
- Mockups on Day 2–3 before anything is built; staging link on Day 6 — source: `lp.ts` FAQ
- Built on WordPress or Astro; every build optimised to load in under 2 seconds — source: `lp.ts` FAQ
- Messenger chat button can be added so customers keep messaging — source: old `Lp.astro` local section (answers #25)
- In-person meeting possible in or near Iligan City — source: `lp.ts` FAQ

## Automations
- Tools: n8n, Zapier, Make, HubSpot, custom code — source: `proof.ts` automationTerms
- Free 15-minute automation check, booked via /contact?service=automations — source: `proof.ts`
- Single automation $299 / ₱9,999: one workflow, live in 5 business days, 14 days of fixes — source: `proof.ts`
- Pack $899 / ₱29,999: up to 3 connected workflows, walkthrough video and written steps, 30 days of fixes — source: `proof.ts`
- Custom from $2,500 (PHP quoted); care $99/month / ₱3,500/month — source: `proof.ts`
- Tool subscriptions are in the client's own name — source: `proof.ts`
- Founding: 20% off for our first 3 automation clients, nothing asked in return — source: `proof.ts`
- Our own lead flow (contact form + chat → Gmail + HubSpot) runs on our business since Oct 2026 — source: teardown note, memory `project_site_chat` (verify wording before use)

## Social media
- Starter $399 / ₱14,999 a month: up to 3 platforms, 12 designed posts, captions, scheduling, monthly report — source: `proof.ts`
- Growth $799 / ₱29,999: up to 5 platforms, 20 posts incl. 4 short videos, stories, replies to comments and DMs on business days, monthly report and call — source: `proof.ts`
- Pro $1,499 / ₱49,999: all platforms, 30 posts incl. 8 short videos, ads management (ad spend paid by the client), content calendar — source: `proof.ts`
- 3-month minimum, then month to month with 30 days' notice — source: `proof.ts`
- Founding: 20% off the first 3 months for our first 3 clients, nothing asked in return — source: `proof.ts`

## Not allowed (unverified or against owner rules)
- Any client review, testimonial, star rating, "trusted by", "rated"
- Any result for a client (traffic, leads, sales, rankings, % uplift, "x times")
- Automation or social clients, case studies or results (none exist: `AUTOMATION_CLIENTS_REAL = false`, `SOCIAL_CLIENTS_REAL = false`)
- "viral" as a promise, "guaranteed views/followers/leads", "never miss a lead", "24/7"
- "award-winning", "Google Partner", "#1", "best in the Philippines"
- Market statistics (e.g. "% of customers check a website") unless a cited source is added to the ledger
- Response times faster than "within one business day"; "same-day"
- "120+ projects by Fazed Digital" (it is the founder's track record)
- Discounts tied to reviews (owner rule, 2026-11-06)
- Any price not listed above; PHP price for custom automations

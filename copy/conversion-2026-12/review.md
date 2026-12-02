# Independent copy review: 7-day website landing pages (PH + USD)

Reviewer: independent conversion copy review (direct response + CRO), 2 Dec 2026.
Read: the two built-page dumps (`lp-ph.txt`, `lp-usd.txt`), `facts.md` (ledger and its "Not allowed" list), the research summary and "Ranked copy directions", and `voice-guide.md`. I spot-checked `src/data/cases.ts`, `case-seo.ts`, `lp.ts` and `team.ts` (FAZED-lp checkout) only to confirm facts the pages state. I ignored the Black Friday block as asked.

**Verdict in one line.** The problem → fix direction is right and the USD table is the best thing on either page. What loses people now is four things: claims a sceptic can check and catch out (PH H1, "Live sites for 8Drive", "No monthly plan to pay"), contradictions at the moment of choosing (Starter vs Growth "most", "under 2s" as a Pro perk, "e-commerce ready" vs "isn't an online store", six vs seven questions), proof they're told to check but can't ("Open these on your phone" with no addresses), and the objections that matter most for each market left out of the FAQ, even though true answers are already written in `lp.ts`.

**Overall: PH 6.1 / 10 · USD 6.2 / 10** (section average, hero and problem table weighted ×2). Both start strong and sag in the middle: client strip, proof, pricing and FAQ all score about 4–6.

---

## 1. Scores by section

Scale 1–10. C = clear in 5 seconds · P = pain in the buyer's words · S = specificity · Pr = proof next to the ask · O = objection handling · CTA = CTA strength. "–" = no CTA belongs there.

### PH page (`/lp/7-day-website/ph`)

| Section | C | P | S | Pr | O | CTA | Why (one line) |
|---|---|---|---|---|---|---|---|
| Hero | 7 | 7 | 7 | 8 | 6 | 7 | Strong shape, but "Your page isn't there" is vague (which page?) and an owner who Googles their own name sees their FB page and stops believing. |
| Client strip | 6 | 2 | 5 | 5 | 3 | – | Six names a PH shop owner won't recognise, with no country or sector, and 8Drive is a private staff system, not a "live site". |
| Sound familiar? | 8 | 8 | 7 | 4 | 8 | 7 | The best section. Rows 4–5 are fears about hiring a builder, not "what selling only on Facebook costs", and the Google fix is the weakest answer to the strongest pain. |
| What you get | 7 | 3 | 5 | 3 | 5 | 6 | Half generic ("every phone", "No templates", "Set up for Google"), repeats the Starter card, and "the package most new sites start with" clashes with Growth "Our pick". |
| How it works | 9 | 5 | 9 | 6 | 9 | 3 | The clock rule up front and the "Late on our side?" band with its conditions are exactly right. No button after the page's strongest reassurance. |
| Proof | 7 | 3 | 6 | 5 | 4 | 2 | "Open these on your phone" but the cards show no addresses or links. "Same team, same care" is filler, and no case looks like a Facebook-only seller. |
| Pricing | 6 | 4 | 7 | 3 | 6 | 7 | Peso prices, GCash/Maya and "after you approve the quote" work. Jargon rows, "e-commerce ready" vs "isn't an online store", two highlighted cards and no after-launch cost hurt it. |
| FAQ | 8 | 5 | 8 | 4 | 6 | 4 | Concrete answers, but it skips the PH objections that decide the sale (why ₱19,999, can I edit it, what do I pay next year). The true in-person answer is already written in `lp.ts` and was cut. |
| Final ask + brief | 8 | 4 | 8 | 7 | 9 | 8 | The founder's name, phone and three terms at the ask are right. It says "Six quick questions" when there are seven. |

### USD page (`/lp/7-day-website`)

| Section | C | P | S | Pr | O | CTA | Why (one line) |
|---|---|---|---|---|---|---|---|
| Hero | 9 | 8 | 7 | 6 | 6 | 7 | The clearest line on either page. "Or 20% off" needs "if we're late", and the hero proof is a Philippine studio, not a US business. |
| Client strip | 6 | 2 | 5 | 6 | 3 | – | US/AU names help here, but no countries are shown and "Live sites for 8Drive" can't be checked. |
| Sound familiar? | 9 | 9 | 7 | 4 | 7 | 8 | Tight and on-angle. "No monthly plan to pay" skips the hosting bill they'll still pay, and "A named team" names nobody. |
| What you get | 7 | 4 | 5 | 3 | 5 | 6 | Good heading ("Nothing rented"), same generic rows as PH. |
| How it works | 9 | 5 | 9 | 6 | 9 | 3 | "Not ready yet? Book when you are." is good. No button after the guarantee band. |
| Proof | 7 | 3 | 6 | 6 | 7 | 2 | The studio intro answers "will anyone reply?", but "8:30am to 5pm Philippine time" means nothing to a US/AU owner until it's put in their time. The cards aren't checkable. |
| Pricing | 6 | 4 | 7 | 3 | 5 | 7 | No reason for $499 next to $5,000 "website in a week" offers, so it can read as cheap. Wise or bank only, with no card option. |
| FAQ | 8 | 5 | 8 | 4 | 5 | 4 | Leaves out "Who will I be working with?" and "Are the domain and hosting included?". Both are already written in `lp.ts`. |
| Final ask + brief | 8 | 4 | 8 | 7 | 9 | 7 | The US number shows on the page, but the thank-you screen shows the PH number. Same six vs seven count. |

---

## 2. The 10 highest-impact changes (ranked)

Everything below is true per `facts.md` (or already written in `src/data/lp.ts` / `cases.ts`, noted where so). Curly apostrophes match the site.

### 1. PH hero: swap the claim a reader can disprove for one they'll nod at, and put the condition in the promise
- **Where:** PH hero H1 line 2 + subline.
- **Current:** `Customers search Google. Your page isn’t there.` / `Get your own website, built from the photos and details you already post. Live in 7 business days, or 20% off.`
- **Replace with:** H1 `Customers search Google. You’re only on Facebook.` (line 2 is 24 characters, inside the 26-character H1 lint). Subline: `Get your own website, built from the photos and details you already post. Live within 7 business days of getting your content, or 20% off if we’re late.`
- **Why:** Facebook pages do show up when people search the business by name, so "Your page isn't there" fails the first thing a doubtful owner does. "You're only on Facebook" is true for the target reader and makes the visitor qualify themselves. The research's #1 finding is to put the condition in the same sentence as the promise. "If we're late" also says who triggers the 20%, which "or 20% off" alone does not. Use the same subline ending on USD: `Get a custom website that’s yours for one fixed price. Live within 7 business days of getting your content, or 20% off if we’re late.`
- **A/B test for PH** (many FB-only food and retail sellers don't feel customers "Google" them): H1 `Buyers fear fake sellers. Show them you’re real.`, built on the Maya fake-seller warning in the ledger.

### 2. USD table: stop "No monthly plan to pay" before a burned owner catches it
- **Where:** USD "Sound familiar?" row 3 fix.
- **Current:** `No monthly plan to pay. Care is optional, from $99 a month.`
- **Replace with:** `No monthly plan with us. Hosting runs in your own account, so every bill is yours to see and move. Care is optional, from $99 a month.`
- **Why:** This reader has been hit by fee creep. They know a website costs something to host, so "no monthly plan to pay" reads like the "no hidden fees" line the research says owners have learned to distrust. Saying where the bill goes turns a doubt into proof of ownership. The fully honest version adds the year-two figure (needs owner input, section 4).

### 3. Hero terms line: explain the price, cut the repeat, and name what the click costs
- **Where:** the small line under the hero buttons.
- **Current (PH):** `From ₱14,999 founding rate · No payment until you approve the quote · Built in Iligan City, Philippines`
- **Replace with (PH):** `From ₱14,999 for our first 5 clients (usually ₱19,999) · No payment until you approve the quote · Pay by GCash, Maya or bank`
- **Current (USD, once the sale strike is gone):** `From $499 · No payment until you approve the quote · Built in Iligan City, Philippines`
- **Replace with (USD):** `From $499, one fixed price · No payment until you approve the quote · 7 quick questions, about 60 seconds`
- **Why:** "Founding rate" is unexplained jargon, and ₱14,999 contradicts the ₱19,999 in the title the visitor just clicked. "For our first 5 clients (usually ₱19,999)" explains it and anchors the saving with a real limit. "Built in Iligan City" is already in both eyebrows. PH buyers decide by payment method, so name it at the button. US buyers hesitate over how much work the click is, so tell them.

### 4. Proof: make "check it yourself" possible
- **Where:** proof section intro + card tag lines (both pages).
- **Current (PH intro):** `Open these on your phone. Same team, same care.`
- **Replace with (PH intro):** `Real sites, live now. Type any address into your phone and look for yourself.`
- **Card tags, current → replacement:** `Iligan City · Web design` → `Iligan City · dottedstudios.com` · `Philippines · Brand + web` → `Philippines · cleenandgreen.com` · `Utah, USA · WordPress` → `Utah, USA · aframingcompany.com` (USD: same three tags. Keep the USD intro, it's good.)
- **Also (both):** `A full rebrand, plus a franchise page that opened a new channel.` → `A full rebrand, plus a franchise page: a sales channel they couldn’t use before.`
- **Why:** with no reviews, the only proof that holds is proof the buyer can check (research, "Honest proof"). Right now the page tells people to open the sites but gives no address, and the cards aren't links. Plain-text domains keep the LP's no-outbound-links rule. "Same team, same care" is the kind of line people skip as filler. "Opened a new channel" is vague; the ledger says what the channel was.

### 5. Client strip: remove the name that can't be checked, add where the clients are
- **Where:** strip under the hero (both).
- **Current:** `120+ projects by our founder since 2022 · Live sites for` + A Framing Company, Cleen & Green, CrateOnScene, The Telecom Shop, Canwell, 8Drive
- **Replace with:** `120+ projects by our founder since 2022, for clients in the USA, Australia and the Philippines, including` + A Framing Company, Cleen & Green, CrateOnScene, The Telecom Shop, Canwell, Dotted Studios (drop 8Drive)
- **Why:** `case-seo.ts` says 8Drive "is a private, staff-only system, so there is no public link". Calling it a "live site" fails as soon as a sceptic looks it up. The countries (ledger: "Countries served") tell the PH buyer this team builds for US and Australian clients, and tell the US buyer there are US clients, before either reads a single name.

### 6. Remove the three contradictions where people choose a package
- **Where / current → replacement:**
  - "What you get" intro: `What’s in Starter, the package most new sites start with.` → `What you get in Starter, our 5-page package.` ("Most new sites start with" isn't in the ledger and clashes with Growth's `Our pick for most businesses`.)
  - Pro card row: `Performance optimised (under 2s load)` → delete the row. The page already says every build is built to load in under 2 seconds, so listing it as a Pro extra makes the reader wonder what Starter really gets.
  - PH pricing intro: `It isn’t an online store or a monthly SEO service. Those are quoted separately.` → `A full online store and monthly SEO work are quoted separately.` (Pro says "E-commerce ready", so "it isn't an online store" contradicts the card below it. Owner to define "e-commerce ready", see section 4.)
  - Feature row (both): `Loads in under 2 seconds` / `Every build is optimised for speed.` → `Built to load in under 2 seconds` / `We optimise every build for speed.` (ledger wording; don't claim the result until it's measured).
- **Why:** each contradiction makes a careful buyer stop and wonder which line is true, and a buyer who stops at the pricing table doesn't click.

### 7. Package "for" lines: describe the buyer's situation, not a growth stage
- **Where:** the line under each package name (both pages, and the same labels in the brief).
- **Current:** `New businesses getting online` / `Growing small businesses` / `Businesses ready to scale`
- **Replace with (PH):** `Moving off Facebook-only` / `You want a blog you can post to yourself` / `10+ pages, ready to sell online`
- **Replace with (USD):** `Replacing a rented site` / `You want a blog you can post to yourself` / `10+ pages, ready to sell online`
- **Why:** people pick a plan by recognising their own situation. "Ready to scale" is agency filler that nobody pictures themselves in. Each new line comes from the card's own rows (5 pages, blog + CMS, 10+ pages + e-commerce ready).

### 8. Give the price a reason (USD) and answer the PH price question
- **Where (USD):** pricing intro.
- **Current:** `Booking systems or a custom store are quoted separately. Pay by Wise or bank transfer, only after you approve the quote.`
- **Replace with:** `Why $499? The scope is fixed, every build follows the same 7-day process, and we’re a small studio in the Philippines. Booking systems or a custom store are quoted separately. Pay by Wise or bank transfer, only after you approve the quote.`
- **Where (PH):** FAQ, new question replacing 03 `What do I need to provide to get started?` (the process section already says this, including the Facebook pull).
- **New PH FAQ:** Q `Why pay ₱19,999 when cheaper websites exist?` A `Because of what’s included and what we promise. A custom design, 5 pages we plan with you, 2 revision rounds, and the domain, site and content are yours. If we’re late on our side, 20% comes off. You see the full price before you pay anything.`
- **Why:** next to $5,000 "website in a week" offers, an unexplained $499 reads as cheap and risky. The reason is already in `lp.ts` ("Why does it cost less than a typical agency?") but was cut from the LP. In the PH, ₱19,999 is 2–4× the bargain tier, and the page never says why it's worth more.

### 9. Answer "will anyone answer?" with names and their own clock
- **Where (USD):** table row 4 fix.
- **Current:** `A named team in the Philippines. A real person replies within one business day.`
- **Replace with:** `Lord Arcamo and a small team in Iligan City, Philippines. A real person replies within one business day.`
- **Where (USD):** proof intro, add after the hours sentence: `That’s late morning to evening in Sydney, and overnight in New York.` (8:30am–5:00pm PHT = 11:30am–8:00pm AEDT and 7:30pm–4:00am EST.)
- **Where (USD FAQ):** replace 03 `What do I need to provide to get started?` with the `lp.ts` question that's already written: `Who will I be working with?` / `A small team based in Iligan City, Philippines, led by our founder. You get a direct line to the people designing and building your site. We reply within one business day, Mon–Fri 8:30am–5:00pm PHT (UTC+8).`
- **Where (PH FAQ):** add the `lp.ts` answer that's already written: `Can you meet in person?` / `If you’re in or near Iligan City, yes. Otherwise we run the kickoff on a video call.`
- **Why:** for overseas buyers, the worry is fake names and silence (research, objection #6). A "named team" with no names makes that worse. For Mindanao buyers, being able to meet in person is the one thing a Manila or Fiverr seller can't offer.

### 10. Get the question count right at the moment of commitment
- **Where:** final ask and brief intro (both).
- **Current:** `Six quick questions, mostly one tap each.` / `6 quick questions. No payment now. You can change your package later.`
- **Replace with:** `Seven quick questions, mostly one tap each.` / `7 quick questions. No payment now. You can change your package later.`
- **Why:** the brief has 7 steps and the progress line says "of 7 answered". A count that's off by one, seen at the exact moment of commitment, is the small untruth that makes people doubt the big promises (7 days, 20% off).

---

## 3. Generic, AI-sounding, confusing, too long or hard to believe

**Reads as generic or AI-written**
- `Same team, same care.` (filler; also not provable for founder-era projects).
- `A custom design / Made for your business. No templates.` Every competitor says this. Name what's custom: `Designed from your photos and brand, page by page.`
- `Works on every phone` ("every" is an overclaim) and the repeated trio `mobile-first, fast-loading and set up for search` (Build step) / `Set up for Google`. These are the three claims the research lists under "words to avoid". → `Built for phones first, then checked on desktop.`
- Plan rows `Custom design system`, `Full brand integration`, `Advanced on-page SEO`, `Priority support`: a shop owner can't picture any of them. Either say what each one is (owner input) or cut it.
- `Unlimited revisions` (Pro): the research flags it as a doubt-raiser and README TBC #3 is still open. A number ("5 revision rounds") is easier to believe. Needs owner input.
- Thank-you: `Explore the Fazed Lab` (in-house name, means nothing to a buyer); `Brief received. You’re in the queue.` sounds cold → `Got it. A real person will reply within one business day with your start date.`

**Confusing**
- PH table intro promises "what selling only on Facebook costs you", but rows 4–5 are about builders. → `Selling only on Facebook costs you. Hiring the wrong builder costs more. Here’s our fix for each.`
- PH table row 1, problem and fix:
  - Problem `Customers search Google for what you sell. Your Facebook page doesn’t show up, so they call someone else.` → `Customers search Google for what you sell. They find a business with a website and message them, not you.`
  - Fix `Your site is set up for Google before launch: the first step to showing up when people search.` → `Before launch, every page gets the title and description Google reads. That’s where being found starts.`
- Two "briefs": the 7-question form is called a brief, and Day 1 is "You fill in a short brief". → Day 1: `You send your logo, photos and references through a short content form. We confirm goals and the timeline.`
- PH pricing highlights two cards: Starter gets the lime button and the "Founding rate · 5 spots" tag, while Growth carries "Our pick for most businesses". Pick one hero card per page.
- Payment timing: "No payment until you approve the quote" (×3 on each page plus variants) sits next to "Refundable deposit before work starts", but the page never says how big the deposit is or when the balance is due. Needs owner input (section 4).
- `A Messenger button` is listed as included in Starter, but the ledger says one "can be added". Confirm it's included at no extra cost.
- `Email it instead` (brief footer): email what, to whom? → `Send this by email instead`.
- USD thank-you screen shows the PH number `+63 906 825 3451`, while the USD page shows `+1 302-405-2423`. Use the US number.
- Black Friday text outside the block: the hero `From $499$249`, the card `Black Friday price` lines, the brief cards' third price and `50% off until Monday 30 November` in the brief footer. Make sure these go with the block.
- The brief opens on a price decision ("Pick a package"). Test opening on the easiest tap (`What kind of business is it?`) and asking about the package later.

**Too long**
- About 1,100 words before the brief on each page. The "What you get" section (~110 words) repeats the Starter card. Cut it to the 4 rows that aren't generic (5 pages planned with you, Messenger button / contact form, yours to keep, design seen on Day 2–3), or fold them into the Starter card. That's the cleanest answer to "reading too much".
- Repeated promises (main page, excluding the brief): "7 business days" ×5, "20% off" ×5, "Iligan City" ×4–5, ownership ×3. Keep each promise at the hero, the table, the guarantee band and the final ask. Remove it from the feature list and the Day 7 step.

**Hard to believe**
- PH: "Customers search Google" may not match the experience of an owner who gets every order from Facebook (food, retail). Hence the A/B test in change #1.
- PH and USD: "Loads in under 2 seconds" is a result nobody has published. Measure a live site first (section 4).
- USD: a $499 custom site in 7 days, with no reason given, reads as too cheap (change #8). "No monthly plan to pay" (change #2). "A named team" with one name (change #9).
- Dotted Studios is the only proof of the 7-day promise, and its own caption says it was built "from their own Figma design". A doubtful reader will notice the design was supplied. Keep it (it's honest), but add a 7-day case built from scratch as soon as one exists.

---

## 4. Missing pieces a page like this usually has

| Missing piece | Can we add it honestly now? | Draft or what's needed |
|---|---|---|
| A compact "Our terms" box under the pricing cards (risk reversal at the decision point) | **Yes** | `Our terms: No payment until you approve the quote. Deposit refunded if you change your mind before work starts. Live within 7 business days of getting your content, or 20% off. The domain, site and content are yours.` |
| A button after the "Late on our side?" band and after the proof cards | **Yes** | `Get my start date →` (the band is the strongest reassurance on the page, and nothing to click follows it) |
| Hours in the buyer's own time | **Yes** (worked out from the ledger hours) | USD: see change #9. AU ads: `Our hours cover your afternoon.` |
| Deposit size and when the balance is due | **Needs owner input** | If true: `A [X]% deposit books your start date. The rest is due at launch, after you’ve approved the site on staging.` This is the direct answer to "I paid and never got a site". |
| Domain registered in the client's name | **Needs owner input** (README TBC #1) | If yes, add to the hero terms line: `Your domain, in your name.` |
| What you pay after year one | **Needs owner input** (yearly domain + hosting) | Under the price cards: `After year one: domain about [₱/$X] a year, hosting about [₱/$X] a year, paid to them, not us.` On USD this is what makes "Own it" believable. |
| "Can I update it myself?" | **Needs owner input** (is Starter on WordPress or Astro? `lp.ts` says "usually WordPress (easy to manage yourself) or Astro") | FAQ once confirmed. A Framing Company ("their team updates it without code") is the proof to point to. |
| What "e-commerce ready" means on Pro | **Needs owner input** | One line on the card: how many products, payments or not. |
| A 30–60 s founder video (Lord on camera reading the terms) | **Needs owner input** (record it) | The strongest honest trust device for a page with no reviews. |
| A case that matches the PH buyer (Facebook-only seller to own site) | **Needs owner input** | Until one exists, `cases.ts` has a better Dotted Studios line, `From a dead portfolio link to a live studio site.` Add it to the ledger, then use it on the card. |
| A measured speed report | **Needs measurement** | Run PageSpeed Insights on dottedstudios.com and print the actual result with its date. Until then, use "built to load in under 2 seconds". |
| A side-by-side comparison | PH: **yes, with no numbers** (FB page only vs your own site: found on Google, your own address, can't be restricted by Facebook). USD 3-year cost: **needs owner input** (year-2 figures; no competitor prices unless cited in the ledger). | |
| Messenger as a contact option (PH) | **Needs owner decision** (the funnel rule allows only the phone link) | `Rather talk first? Call, text or message us on Messenger.` PH buyers live in Messenger. |
| Card or PayPal (USD) | **Needs owner input** | Wise/bank only is a likely drop-off for US buyers (research: test in calls). |
| Reviews or testimonials | **No** (`LP_REVIEWS_REAL = false`) | Ask after each real launch, never tied to a discount (owner rule, 6 Nov). |
| Spot counters or a countdown | **No** | Keep the real caps as plain text (15 builds a month, 5 founding spots). |

---

## 5. Page title and meta description

**PH now.** Title `Website in 7 Days, From ₱19,999 | Fazed Digital Philippines` (59 characters). Meta `Custom website for your Philippine business, live in 7 days. From ₱19,999, fixed price. Pay via GCash, Maya or bank. Built in Iligan City, Mindanao.` (148).
Clear and priced, and naming the payment methods is a real click driver in PH. But it never names the reader's situation (Facebook-only), the late remedy or ownership: the things that set Fazed apart from ₱5k sellers in the results.

- **Title:** `Philippine Business Website in 7 Days, From ₱19,999 | Fazed Digital` (the price falls inside the first 51 characters, so it survives truncation. Only the brand gets cut.)
- **Meta:** `Selling only on Facebook? Get a website you own, live in 7 business days or 20% off. From ₱19,999. Pay by GCash, Maya or bank after you approve the quote.` (about 155)

**USD now.** Title `Professional Website in 7 Days, From $499 | Fazed Digital` (57). Meta `A custom, mobile-ready, SEO-ready small business website, designed, built and launched in 7 days. Fixed price from $499. You own everything.` (140).
"Professional", "mobile-ready" and "SEO-ready" are the most repeated claims in this market (research, "words to avoid"). The page's actual hook, owning instead of renting, isn't in the title at all, and the keyword map's primary phrase ("small business website 7 days") is only half there.

- **Title:** `Own Your Small Business Website in 7 Days, From $499 | Fazed Digital` (the brand may be cut; the claim and price survive)
- **Meta:** `Stop renting your website. Get a custom small business site you own, live in 7 business days or 20% off. One fixed price from $499. No monthly plan with us.` (156)

**For paid traffic:** make the ad headline and the H1 use the same words ("Renting your website?" / "You're only on Facebook"). A visitor who sees the ad's words repeated in the first line of the page knows they've landed in the right place.

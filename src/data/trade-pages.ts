// Market and trade pages: /usa, /web-design-for-contractors, /web-design-for-law-firms (docs/seo/usa-and-trade-pages-plan.md).
// One template (src/pages/[trade].astro), content per page here. Copy: copy/trade-pages/<page>.md (The Wordsmith, 10 Dec 2026,
// local-service-copy ledger copy/trade-pages/facts.md). Every page stands on a real case (cases.ts); prices come from proof.ts
// and lp.ts, never typed. No sentence is shared between these pages or with /australia (doorway rule).
// Owner, 10 Dec 2026: name A Framing Company and QLD Law Group here; the only US hours promise is the async one
// (reply within one business day, your evening is our morning). Never US-hours cover, a US office or US staff.
// OG cards: scripts/generate-og.mjs reads `og` below. New pages: add an entry, a footer/case link, and check the sitemap.
import { prices } from './proof.ts';
import { NAP } from './site.ts';

type Pair = [string, string];
/** a client case (slug = cases.ts) or, with `concept`, a Fazed concept site for a fictional brand (nocode.ts id): always
 *  labelled as a concept, never client work or results, and never the main proof on its own */
export interface TradeCase { slug: string; concept?: string; /* slug: '' for a concept */ eyebrow: string; h2: Pair; body: string[]; built: string[]; changed: string }
export interface TradePage {
  title: string; description: string; crumb: string;
  /** Service schema */
  name: string; serviceType: string; areaServed: string[]; hreflang?: string;
  eyebrow: string; h1: Pair; lead: string; ghost: string;
  /** show the US phone line (site.ts NAP.phoneUS) in the hero and the closing band */
  usPhone?: boolean;
  /** /usa only: our hours on each US clock */
  clock?: { eyebrow: string; h2: Pair; lead?: string };
  needs: { eyebrow: string; h2: Pair; lead?: string; items: { t: string; d: string }[] };
  /** first = the main case (big screenshot); the rest render smaller */
  cases: TradeCase[];
  reviews: { eyebrow: string; h2: Pair; lead: string };
  /** 'seven': the three 7-day packages; 'split': a 7-day site + custom work in proof.ts customRange */
  price: { eyebrow: string; h2: Pair; plans: 'seven' | 'split'; body: string[]; split?: { site: Pair; custom: Pair; customLine: string; offer: string } };
  also?: { label: string; href: string };
  faqH: string; faq: { q: string; a: string }[];
  related: { href: string; label: string }[];
  end: { h: string; body: string; label: string };
  og: { eyebrow: string; title: string; meta: string };
}

const U = prices.usd;

/* ── the US clock (/usa): Manila is UTC+8 all year; US standard time is shown, daylight time moves us one hour later ── */
const TRACK = { from: 8, to: 32 }; // 8am to 8am the next day, on the visitor's clock
const OURS = { from: 8.5, to: 17 }; // Mon–Fri 8:30am–5:00pm PHT (site.ts NAP.hours)
const clockLabel = (h: number) => { const x = ((h % 24) + 24) % 24, hr = Math.floor(x), m = x % 1 ? ':30' : ''; return `${hr % 12 === 0 ? 12 : hr % 12}${m}${hr >= 12 ? 'pm' : 'am'}`; };
const ZONES = [
  { zone: 'Eastern', note: 'New York, Atlanta, Miami', behind: 13 },
  { zone: 'Central', note: 'Chicago, Dallas, Houston', behind: 14 },
  { zone: 'Mountain', note: 'Denver, Salt Lake City', behind: 15 },
  { zone: 'Pacific', note: 'Los Angeles, Seattle', behind: 16 },
];
export const usClock = {
  pct: (h: number) => `${((h - TRACK.from) / (TRACK.to - TRACK.from)) * 100}%`,
  ticks: [8, 12, 16, 20, 24, 28, 32].map((at) => ({ at, label: at === 24 ? 'midnight' : at === 12 ? 'noon' : clockLabel(at) })),
  rows: ZONES.map((z) => {
    const from = OURS.from - z.behind + 24, to = OURS.to - z.behind + 24; // on the evening of the visitor's day
    const shared = Math.max(0, Math.min(17, to) - Math.max(9, from));
    return { ...z, from, to, fromLabel: clockLabel(from), toLabel: clockLabel(to), shared, sharedLabel: shared ? `${shared * 60} minutes` : 'no hours' };
  }),
};
if (NAP.hours !== 'Mon–Fri 8:30am–5:00pm PHT') throw new Error('trade-pages.ts: NAP.hours changed; update OURS for the US clock');

/** {starter} {growth} {pro} {page} {care} {customRange} → proof.ts prices */
const fill = (s: string) => s.replace(/\{(starter|growth|pro|page|care|customRange)\}/g, (_, k) => (k === 'customRange' ? prices.customRange : U[k as keyof typeof U]));
const deep = <T,>(v: T): T => (typeof v === 'string' ? fill(v) : Array.isArray(v) ? v.map(deep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : v) as T;

const pages: Record<string, TradePage> = {
  usa: {
    title: 'Affordable Web Design for Small Business USA | Fazed Digital',
    description: 'Affordable web design for small business in the USA, built by a Philippines team. Fixed US-dollar prices, 5-page sites from {starter}, live in 7 days.',
    crumb: 'Web design for the USA', name: 'Web design for US small businesses', serviceType: 'Website design and development',
    areaServed: ['United States'], hreflang: 'en-US',
    eyebrow: 'For US small businesses · Built from Iligan City, Philippines',
    h1: ['Affordable web design', 'for small business in the USA.'],
    lead: 'Fazed Digital is a web design team in the Philippines that builds sites for small businesses in the USA. Our prices are fixed in US dollars before work starts, and our 5-page sites start at {starter}. We’ve built for a Utah framing contractor and a US events platform, so we know how a project runs with a client an ocean away.',
    ghost: 'See our US work', usPhone: true,
    clock: { eyebrow: 'Working hours', h2: ['Your evening,', 'our morning.'], lead: 'Message us any time; we reply within one business day. Your evening is our morning, so work moves while you sleep. We book calls in a slot that suits both sides.' },
    needs: {
      eyebrow: 'Outsource web design, minus the guesswork', h2: ['Working with', 'a Philippines team.'],
      items: [
        { t: 'A written brief, then a link', d: 'You send your details on Day 1 through a short form. We send a staging link to review, so you click through the real site on your own phone and reply when it suits you.' },
        { t: 'Fewer calls than you’d think', d: 'Most of the project doesn’t need one, because the brief is written down and the reviews happen on a link. When a call helps, we find a time that works on both clocks.' },
        { t: 'Prices in US dollars', d: 'You get one price, in dollars, before work starts. Nothing is hourly and nothing is an open-ended retainer. Extra pages later are {page} each.' },
        { t: 'A US phone line', d: `Call or text ${NAP.phoneUS} from the States. We work on Manila hours, so we answer it during our working day.` },
        { t: 'It’s yours, start to finish', d: 'The domain is registered in your name, the site and content belong to you, and there’s no lock-in contract.' },
        { t: 'Paying from the US', d: 'By Wise or bank transfer. We send the details with your quote, and you pay nothing until you approve it.' },
      ],
    },
    cases: [
      {
        slug: '01', eyebrow: 'Real work for US clients · Utah', h2: ['A Framing Company,', 'Utah.'],
        body: ['A Utah framing contractor with strong work and a website that didn’t show it. The old site was outdated and had no portfolio, so they were losing bids to competitors who simply looked more credible online.', 'We built a clean, fast WordPress site in 6 weeks, with their finished projects front and centre and pages for wood framing, concrete and roofing.'],
        built: ['Pages for each trade, aimed at contractors, developers and homeowners', 'A gallery of finished builds that backs up each bid', 'A phone-first layout for people checking from a job site', 'A WordPress setup the team updates without a developer'],
        changed: 'A website they now pitch new work with.',
      },
      {
        slug: '03', eyebrow: 'USA · Automotive events', h2: ['CrateOnScene.', 'Live in 5 weeks.'],
        body: ['CrateOnScene needed to go from idea to live product, fast: one hub for drivers, spectators, businesses and organisers around car shows and racing events across the US. We shipped it as an installable web app in 5 weeks, with no app store in the way.'],
        built: [], changed: '',
      },
    ],
    reviews: { eyebrow: 'Google reviews', h2: ['What people', 'say.'], lead: 'Both reviews are from small-business owners we’ve built for. One runs a real estate and investing business in the US, and the other runs a branding studio in the Philippines.' },
    price: {
      eyebrow: 'Prices in US dollars', h2: ['Fixed prices,', 'one week.'], plans: 'seven',
      body: ['Most US small businesses start with {starter} for 5 pages and 2 revision rounds. {growth} gets 8 pages and a blog, and {pro} is for 10 or more pages.', 'We launch within 7 business days of Day 1 if your content is in on time and you answer each review inside 24 hours. If the delay is ours, you get 20% off.'],
    },
    also: { label: 'Compare the three 7-day packages', href: '/lp/7-day-website' },
    faqH: 'Questions US owners ask.',
    faq: [
      { q: 'Are you really based in the Philippines?', a: `Yes. Our studio is in ${NAP.city}, on the island of Mindanao. We have no office or staff in the States, and everything runs online. If you’d like to see who you’re hiring, the free website check is a video call with the team.` },
      { q: 'What’s the time difference?', a: 'Manila is 12 hours ahead of New York in summer and 13 in winter. Our working day lands between 8:30pm and 5am Eastern in summer, and 7:30pm and 4am in winter. A message sent at the end of your day reaches us during ours, and we reply within one business day.' },
      { q: 'How long does a site take?', a: 'Our packages launch in 7 business days from Day 1. Bigger builds take longer: the framing contractor’s site took 6 weeks, and our platform and system builds have run from 5 to 14 weeks.' },
      { q: 'What does affordable mean here, and what do I get for {starter}?', a: 'You get a custom-designed site rather than a template: 5 pages, a mobile layout, on-page SEO setup, a contact form and 2 revision rounds. The price is low because the scope is fixed and the team is small. It isn’t low because corners are cut.' },
      { q: 'Do I own the site?', a: 'Yes. The domain, the site and the content are yours, and there’s no lock-in contract. Care plans from {care} are optional.' },
    ],
    related: [
      { href: '/blog/small-business-website-cost-us', label: 'Small business website cost in the US' },
      { href: '/blog/time-difference-philippines-usa-web-projects', label: 'Running a web project across the time difference' },
      { href: '/blog/outsource-web-development-philippines', label: 'Outsourcing web development to the Philippines' },
      { href: '/web-design-for-contractors', label: 'Websites for contractors' },
    ],
    end: { h: 'Talk to us before you pay.', body: 'We look at your current site on a Google Meet call and tell you what we’d change first. No pitch deck, and no obligation to hire us.', label: 'Book my free 15-minute website check' },
    og: { eyebrow: 'Web design for the USA · from the Philippines', title: 'Affordable web design for US small business.', meta: 'From {starter} · Live in 7 days · You own everything' },
  },

  'web-design-for-contractors': {
    title: 'Website for Contractors That Works on Site | Fazed Digital',
    description: 'A website for contractors that takes quote requests, shows your work and loads on a phone. Built for a Utah framing company. 7-day sites from {starter}.',
    crumb: 'Websites for contractors', name: 'Website design for contractors', serviceType: 'Contractor and construction company website design',
    areaServed: ['United States', 'Australia', 'Philippines'],
    eyebrow: 'For contractors and builders · English-speaking markets',
    h1: ['Website for contractors.', 'Show the work. Get the bid.'],
    lead: 'A website for contractors has one job: make a general contractor, developer or homeowner trust you enough to send the plans. We built that for A Framing Company, a Utah framing contractor, and we build construction company websites for crews in any English-speaking country. Packages start at {starter}.',
    ghost: 'See the contractor site',
    needs: {
      eyebrow: 'The short list', h2: ['What a contractor site', 'must do.'],
      items: [
        { t: 'A quote request form', d: 'One short form that asks for the job type, the location and the plans. It lands in your inbox, and the person sending it knows what happens next.' },
        { t: 'License and insurance shown', d: 'Put the license number and proof of insurance where a GC looks first. Bid packages get checked, and a site that shows both saves a phone call.' },
        { t: 'A project gallery', d: 'Finished builds, sorted by trade, with the type of build and the place. Photos of real jobs do more than any slogan.' },
        { t: 'Your service area', d: 'Say where you work in plain words. People should know in five seconds whether you’ll take their job.' },
        { t: 'A page for each trade', d: 'Framing, concrete, roofing or whatever you do gets its own page. That helps the visitor, and it helps search find the right page for the right job.' },
        { t: 'Made for a phone on a job site', d: 'Plenty of visitors open the site standing on a job site or in a driveway. It has to load fast, read cleanly and let them call you in one tap.' },
      ],
    },
    cases: [{
      slug: '01', eyebrow: 'A real contractor site · Utah', h2: ['Built for a', 'framing contractor.'],
      body: ['A Framing Company does wood framing, concrete and roofing on residential and commercial builds. Their old site was outdated and had no portfolio, and they were losing bids to competitors who looked more credible online.', 'We built a clean WordPress site in 6 weeks, written for three audiences: general contractors, developers and homeowners.'],
      built: ['Pages for wood framing, concrete and roofing', 'A gallery of finished builds across Utah', 'Past-client testimonials where decisions get made', 'A WordPress CMS the team edits themselves'],
      changed: 'Within weeks of launch, they reported a clear rise in enquiries from contractors and developers: some found them through search, others were sent the site during bidding.',
    }],
    reviews: { eyebrow: 'Google reviews', h2: ['How we', 'work.'], lead: 'These two Google reviews come from a US real estate investor and a Philippine branding studio. Neither is a contractor, so read them as notes on how we work.' },
    price: {
      eyebrow: 'Price and timeline', h2: ['Packages', 'and timing.'], plans: 'seven',
      body: ['A small contractor site can use a 7-day package: {starter} for 5 pages, {growth} for 8 pages with a blog for project updates, and {pro} for 10 or more pages.', 'The 7 days start once we have your photos and details, and we need feedback within 24 hours at each review. Miss it on our side and it’s 20% off. A fuller build like A Framing Company’s took 6 weeks and is quoted once we know the scope.'],
    },
    also: { label: 'Look at the 7-day package in full', href: '/lp/7-day-website' },
    faqH: 'Questions contractors ask.',
    faq: [
      { q: 'How much does a contractor website cost?', a: 'Five pages with a contact form and 2 revision rounds is {starter}. Eight pages with a blog is {growth}. Extra pages are {page} each, and care plans start from {care}. Custom builds run {customRange}.' },
      { q: 'Can I add my own projects?', a: 'Yes. We can build the site on WordPress so your team adds projects and edits pages without code. That’s how A Framing Company runs theirs, with no developer for day-to-day changes.' },
      { q: 'How long does a contractor site take?', a: '7 business days on a package, once we have your content. A Framing Company’s larger site took 6 weeks.' },
      { q: 'Where are you, and do you work outside the US?', a: 'We’re in Iligan City, Philippines, and we work online with clients in the USA, Australia and the Philippines. A Framing Company, in Utah, is our contractor client. We can build for crews in other English-speaking countries too.' },
      { q: 'Will it help me win bids and get found?', a: 'A site can’t win a bid for you, and no one can promise rankings. What it can do is give a GC or developer a place to check your work before they call. A Framing Company found that some enquiries came from search and some from people sent the site during bidding.' },
    ],
    related: [
      { href: '/blog/website-design-general-contractors', label: 'Website design for general contractors' },
      { href: '/blog/wordpress-vs-custom-build', label: 'WordPress or a custom build?' },
      { href: '/services/web-design', label: 'Our web design and development service' },
      { href: '/usa', label: 'Working with us from the USA' },
    ],
    end: { h: 'See what a GC would see.', body: 'Show us your current site, or tell us you don’t have one. We’ll say what a GC would notice first, on a 15-minute Google Meet call.', label: 'Book my free 15-minute website check' },
    og: { eyebrow: 'Websites for contractors · Case: A Framing Company, Utah', title: 'Website for contractors. Show the work.', meta: 'Quote form · Project gallery · From {starter}' },
  },

  'web-design-for-law-firms': {
    title: 'Law Firm Website Design, Portals and Apps | Fazed Digital',
    description: 'Law firm website design with practice-area pages, consult booking and a secure client portal, as built for QLD Law Group. We are based in the Philippines.',
    crumb: 'Websites for law firms', name: 'Law firm website design and client portals', serviceType: 'Law firm website design and client portal development',
    areaServed: ['United States', 'Australia', 'Philippines'],
    eyebrow: 'For law firm partners and practice managers',
    h1: ['Law firm website design.', 'A site and a portal clients use.'],
    lead: 'We design law firm websites and build the client portals behind them. For QLD Law Group, a Queensland firm, we delivered a website, a secure client portal and an iOS and Android app in 14 weeks. Practice websites start at {starter}.',
    ghost: 'See the QLD Law Group build',
    needs: {
      eyebrow: 'Five jobs, in order', h2: ['What a law firm site', 'must do.'],
      items: [
        { t: 'Practice-area pages', d: 'One page for each area of law, in the words clients actually use. A person with a tenancy problem should land on the page that sounds like theirs.' },
        { t: 'Consult booking', d: 'Let a visitor ask for a consultation without a phone call. Keep the form short, and tell them when someone will reply.' },
        { t: 'Private enquiries', d: 'Say how the firm handles what a new client sends. We build the form, the inbox and the follow-up steps around your own intake process, and we don’t make legal-compliance claims for you.' },
        { t: 'A client portal', d: 'This is the part that changed things for QLD Law Group. Clients track matter progress, upload documents and message their lawyer, so fewer routine questions turn into phone calls.' },
        { t: 'A mobile app, if you want one', d: 'The same portal can sit in an iOS and Android app. It’s an option, not a requirement, and it earns its place when clients check in from their phones.' },
      ],
    },
    cases: [{
      slug: '08', eyebrow: 'A Queensland law firm · Australia', h2: ['Three products,', 'one client.'],
      body: ['QLD Law Group serves individuals and companies across several practice areas, and it needed a complete overhaul. We delivered a conversion-focused website, a web app portal and an iOS and Android app, all designed around the client, with the firm’s red palette running through every screen.'],
      built: ['Website, web app and mobile app delivered as one suite', 'A secure portal for matter tracking and document exchange', 'iOS and Android apps extending portal access', 'Less admin, because clients self-serve uploads and status checks'],
      changed: 'The firm launched with a digital presence that sets them apart from firms still running on phone and email. Matters are more transparent, documents move faster, and the firm can take on more clients without adding admin overhead.',
    }],
    reviews: { eyebrow: 'Google reviews', h2: ['Notes on', 'how we work.'], lead: 'Our two Google reviews so far are from a real estate investor in the US and a branding studio in the Philippines. Neither is a law firm, so read them as notes on how we work.' },
    price: {
      eyebrow: 'Price and timeline', h2: ['Website', 'or full portal.'], plans: 'split',
      split: { site: ['A practice website', '7-day Starter to Pro'], custom: ['Website, portal and app', 'Custom, quoted per project'], customLine: 'A client portal, an app, or both, built to the firm’s workflow. QLD Law Group’s website, portal and app took 14 weeks together.', offer: 'Custom website, client portal and app' },
      body: ['A practice website can be a 7-day package, starting at {starter} for 5 pages. A client portal or app is custom work in the {customRange} range, quoted once we know the scope.'],
    },
    also: { label: 'How a 7-day practice website works', href: '/lp/7-day-website' },
    faqH: 'Questions law firms ask.',
    faq: [
      { q: 'How much does a law firm website cost compared with a portal?', a: 'A practice website starts at {starter} for 5 pages, or {growth} for 8 pages with a blog. A portal or app is custom, in the {customRange} range, and the price depends on the products you need and what the portal must do.' },
      { q: 'Do you build client portals?', a: 'Yes. QLD Law Group’s portal lets clients follow matter progress, upload documents and message their lawyer. It’s a secure client portal, built to the firm’s workflow.' },
      { q: 'What does a practice website include?', a: 'On the {starter} package: 5 custom-designed pages, a mobile layout, on-page SEO setup, a contact form and 2 revision rounds. {growth} adds 8 pages and a blog for legal updates, and {pro} covers 10 or more pages.' },
      { q: 'How long does a law firm build take?', a: 'A practice website on a package launches in 7 business days from Day 1. A website, portal and app together took 14 weeks for QLD Law Group.' },
      { q: 'Can clients use it on their phone?', a: 'Yes. QLD Law Group’s portal works in a browser and as an iOS and Android app, so a client can check status without calling the office.' },
    ],
    related: [
      { href: '/blog/law-firm-websites-australia', label: 'Law firm websites in Australia' },
      { href: '/services/web-design', label: 'Web design for a firm’s public site' },
      { href: '/services/web-app-development', label: 'Custom portals and web apps' },
      { href: '/blog/wordpress-vs-custom-build', label: 'WordPress or custom: which suits a firm' },
    ],
    end: { h: 'Scope it with us.', body: 'Tell us what your firm needs: a new site, a portal or both. We’ll give you an honest view on a 15-minute Google Meet call.', label: 'Book my free 15-minute website check' },
    og: { eyebrow: 'Law firm websites · Case: QLD Law Group, Queensland', title: 'Law firm website design and client portals.', meta: 'Website · Client portal · iOS and Android app' },
  },
  'web-design-for-cleaning-companies': {
    title: 'Cleaning Company Website With a Quote Form | Fazed Digital',
    description: 'A cleaning company website with clear service scopes, a quick quote request and a premium brand look that fits. Built for Cleen & Green. From {starter}.',
    crumb: 'Websites for cleaning companies', name: 'Website design for cleaning companies', serviceType: 'Cleaning company website and brand design',
    areaServed: ['Philippines', 'United States', 'Australia'],
    eyebrow: 'For cleaning companies · Philippines, USA and Australia',
    h1: ['Cleaning company website.', 'Look as good as the job you do.'],
    lead: 'A cleaning company website has to settle one question fast: can I trust these people in my home or my building? We answered it for Cleen & Green, a premium cleaning company in the Philippines, with a new brand and a WordPress site. Cleaning business website design starts at {starter} for a 5-page site.',
    ghost: 'See the Cleen & Green site',
    needs: {
      eyebrow: 'Before the first quote', h2: ['What a cleaning site', 'must do.'],
      items: [
        { t: 'A one-minute quote request', d: 'Ask for the type of clean, the size of the place and the best way to reach the person. Anything longer than that and a busy homeowner closes the tab.' },
        { t: 'Scopes written down', d: 'Say what a deep clean covers and what it doesn’t. A visitor who can read the scope doesn’t have to phone you to find out.' },
        { t: 'A page for each service', d: 'House cleaning, post-construction cleaning, car interior detailing and disinfection are different jobs with different buyers. Give each one its own page.' },
        { t: 'Reviews next to the ask', d: 'Put a customer’s words beside the quote button, where the visitor is deciding. Tucked away in the footer, the same review does far less work.' },
        { t: 'A look that matches the work', d: 'Customers judge the cleaning company by the website before they judge the crew by the clean. Tired colours and clashing type say the opposite of spotless.' },
        { t: 'Easy to update', d: 'Prices, service areas and offers change. Your team should edit them in the page without waiting on a developer.' },
      ],
    },
    cases: [{
      slug: '02', eyebrow: 'A real cleaning company site · Philippines', h2: ['Built for a', 'premium cleaner.'],
      body: ['Cleen & Green does deep house cleaning, post-construction cleaning, car interior detailing and eco-safe disinfection. They wanted to sit above the usual cleaning service, but their brand and old website made them look ordinary.', 'We designed a full identity around their eco values and built a WordPress site on top of it in 8 weeks.'],
      built: ['A fresh green identity, with a clean type system', 'Service pages with clear scopes, one per job', 'A quote request flow with testimonials at the decision points', 'A franchise page, built to bring in serious enquiries'],
      changed: 'The brand now matches the service. Quote requests convert better, every touchpoint looks consistent, and the franchise section opened a growth channel they couldn’t use before.',
    }],
    reviews: { eyebrow: 'Google reviews', h2: ['From our', 'Google profile.'], lead: 'The two Google reviews below come from a US real estate and investing business and a Philippine branding studio. Neither owns a cleaning company, and we won’t pretend they do.' },
    price: {
      eyebrow: 'Price and timeline', h2: ['Site only,', 'or brand too.'], plans: 'seven',
      body: ['If you already have a logo you like, a 7-day package covers the site: {starter} gets 5 pages, {growth} gets 8 plus a blog, and {pro} gets 10 or more.', 'Brand identity is quoted per project, because no two brands need the same work. Cleen & Green needed both, and the brand and site together took 8 weeks.'],
    },
    also: { label: 'See what the 7-day packages include', href: '/lp/7-day-website' },
    faqH: 'Cleaning business questions.',
    faq: [
      { q: 'How much does a cleaning business website cost?', a: 'Expect {starter} for a 5-page site with a quote form, and {growth} once you want a blog and 8 pages. Each extra page is {page}, care plans begin at {care}, and a logo and brand system is quoted per project.' },
      { q: 'Can customers ask for a quote online?', a: 'Yes. We build the quote request into the site and keep it short. Cleen & Green’s flow is short on purpose, and their quote requests now convert better.' },
      { q: 'Do you design the logo as well?', a: 'Yes, we offer brand identity alongside web design. For Cleen & Green we did both, so the colours, type and website grew from the same idea.' },
      { q: 'Can I add a franchise or partner page?', a: 'Yes. Cleen & Green’s franchise page has its own space on the site, so it reads as a serious opportunity and not an afterthought. If you plan to grow that way, we’d scope it with you.' },
      { q: 'How long will it take?', a: 'A website alone on a package takes 7 business days once we have your content. Cleen & Green’s rebrand and site together took 8 weeks.' },
    ],
    related: [
      { href: '/blog/website-for-cleaning-business', label: 'A website for a cleaning business' },
      { href: '/blog/cleaning-business-branding-philippines', label: 'Branding a cleaning business in the Philippines' },
      { href: '/services/branding', label: 'Our brand identity service' },
      { href: '/work/02', label: 'The Cleen & Green case study' },
    ],
    end: { h: 'Show us your site as it is.', body: 'Send a link to your site, or to your Facebook page if that is all you have. We’ll tell you what a new customer sees first, in a 15-minute chat on Google Meet.', label: 'Book my free 15-minute website check' },
    og: { eyebrow: 'Cleaning company websites · Case: Cleen & Green', title: 'Cleaning company website. Quote form included.', meta: 'Brand and site · Franchise page · From {starter}' },
  },

  'web-design-for-car-rental': {
    title: 'Car Rental Website With Booking and Fleet | Fazed Digital',
    description: 'A car rental website with booking, or the fleet system behind it. We built 8Drive’s staff booking system in the Philippines. Sites from {starter}.',
    crumb: 'Websites for car rental', name: 'Car rental websites and booking systems', serviceType: 'Car rental website and booking system development',
    areaServed: ['Philippines', 'United States', 'Australia'],
    eyebrow: 'For car rental owners · Philippines, USA and Australia',
    h1: ['Car rental website with booking.', 'Know where every car is.'],
    lead: 'A car rental website with booking has two halves: the public pages where a customer picks a car, and the system your staff use to keep the fleet straight. We built the second half for 8Drive Cars in the Philippines, a staff system for bookings, fleet and chauffeurs. We build the first half too, and we’ll say which is which. A rental site starts at {starter}.',
    ghost: 'See the 8Drive system',
    needs: {
      eyebrow: 'The rental list', h2: ['What a rental site', 'must do.'],
      items: [
        { t: 'Fleet pages with real cars', d: 'One page for each vehicle or class, with photos of your actual cars, seats, and what’s included. Stock images make a small operator look like a reseller.' },
        { t: 'Self-drive and chauffeur', d: 'Keep them apart, because the buyers differ. Let a visitor choose one before they read anything else.' },
        { t: 'A booking or enquiry path', d: 'A customer needs a clear way to say which car, which dates and where to pick up. Whether that is a booking engine or a short request form depends on how you run.' },
        { t: 'Rates and terms stated', d: 'Show what the rental costs, what’s covered and what you ask for at pickup. Surprises at the counter lose repeat customers.' },
        { t: 'One truth about availability', d: 'The site, the front desk and the phone should all work from the same fleet list. When they don’t, someone gets a car that isn’t there.' },
        { t: 'Quick on a phone', d: 'Plenty of renters search from a phone, sometimes from the airport. The page has to load fast and put a call button in reach.' },
      ],
    },
    cases: [{
      slug: '06', eyebrow: 'A real rental build · Philippines', h2: ['Our rental', 'system.'],
      body: ['8Drive offers premium self-drive and chauffeured rentals. Their bookings, fleet availability, customer records and chauffeur schedules ran mostly by hand, with no central system. We built the 8Drive intranet, a web application for the whole rental workflow, in 10 weeks.', 'It’s the system staff use all day, so there’s no public link to share. The case covers that staff workflow. If you want customers to book on your own website, we scope that as its own piece of work.'],
      built: ['Fleet management with real-time availability', 'Booking and reservation management', 'Customer records and chauffeur assignment', 'Operational reporting, in a dark navy interface that matches their brand'],
      changed: '8Drive moved from scattered manual processes to one system that runs the whole operation. Bookings got noticeably faster, fleet visibility improved, and management had clear operational data for the first time.',
    }],
    reviews: { eyebrow: 'Google reviews', h2: ['Two reviews,', 'word for word.'], lead: 'Our Google profile has two reviews, one from a US real estate and investing business and one from a Philippine branding studio. Neither rents out cars, so take them as a view of how we run a project.' },
    price: {
      eyebrow: 'Price and timeline', h2: ['Rental site', 'or system.'], plans: 'split',
      split: { site: ['A rental website', '7-day Starter to Pro'], custom: ['Booking and fleet system', 'Custom, quoted per project'], customLine: 'Bookings, fleet availability, customer records and staff tools, priced after we learn how you rent. 8Drive’s system took 10 weeks.', offer: 'Custom car rental booking and fleet system' },
      body: ['Your public rental website fits a 7-day package: {starter} for 5 pages, {growth} for 8 with a blog, {pro} for 10 or more. The booking and fleet system behind it is custom, priced at {customRange} after we learn how you rent.'],
    },
    also: { label: 'Compare the 7-day packages', href: '/lp/7-day-website' },
    faqH: 'Car rental questions.',
    faq: [
      { q: 'How much does a car rental website cost?', a: 'A basic 5-page rental site costs {starter}. Adding a blog and going to 8 pages makes it {growth}. Pages beyond that are {page} each, and a booking or fleet app is quoted at {customRange}.' },
      { q: 'Can customers book on the website itself?', a: 'Yes, if you want that. The 8Drive case is about the staff side: bookings, fleet and chauffeurs. A customer booking flow on your own site is scoped for your setup and priced before we start.' },
      { q: 'Can your system show real-time fleet availability?', a: 'In 8Drive’s staff system, yes: availability updates as the team works. Showing that on a public site would mean connecting the two, and we’d scope that as custom work.' },
      { q: 'Can I see the 8Drive system?', a: 'Not as a public link, because it’s an internal tool. The case study explains what it does, and we can talk through the build on a call.' },
      { q: 'How long does a rental system take?', a: 'A package site is live 7 business days after Day 1. A system on the scale of 8Drive’s took 10 weeks.' },
    ],
    related: [
      { href: '/blog/car-rental-booking-system-philippines', label: 'Car rental booking systems in the Philippines' },
      { href: '/blog/online-booking-system-philippines', label: 'Online booking systems in the Philippines' },
      { href: '/services/web-app-development', label: 'Custom web apps and systems' },
      { href: '/work/06', label: 'The 8Drive Cars case study' },
    ],
    end: { h: 'Tell us how you rent.', body: 'Do you take bookings by message, by phone, or through a spreadsheet? Walk us through it in 15 minutes on Google Meet, and we’ll say what to build first.', label: 'Book my free 15-minute website check' },
    og: { eyebrow: 'Car rental websites and systems · Case: 8Drive Cars', title: 'Car rental website with booking and fleet control.', meta: 'Fleet · Bookings · Chauffeurs · Sites from {starter}' },
  },

  'web-design-for-clinics': {
    title: 'Clinic Website Design With Admin Portal | Fazed Digital',
    description: 'Clinic website design for wellness and health practices: a clear public site and an admin portal for your team, as built for Canwell. Sites from {starter}.',
    crumb: 'Websites for clinics', name: 'Clinic and wellness website design', serviceType: 'Clinic and wellness website and admin portal development',
    areaServed: ['Australia', 'United States', 'Philippines'],
    eyebrow: 'For clinics and wellness practices · Australia, USA and Philippines',
    h1: ['Clinic website design.', 'Clear for visitors, simple for your team.'],
    lead: 'Good clinic website design does two things: it tells a worried or curious visitor what you offer, and it gives your staff a tidy way to run the rest. Our closest case is Canwell, an Australian health and wellness platform, where we built a public site and a separate admin portal in 8 weeks. Canwell isn’t a clinic, and this page explains what carries over. A practice site starts at {starter}.',
    ghost: 'See the Canwell build',
    needs: {
      eyebrow: 'For a practice', h2: ['What a clinic site', 'must do.'],
      items: [
        { t: 'Services in everyday words', d: 'Describe each service the way a visitor would ask for it, not the way a textbook names it. If someone can’t find their problem on the page, they leave.' },
        { t: 'The people behind it', d: 'Show your practitioners, their roles and what they do. Visitors want to know who they will meet before they commit.' },
        { t: 'A clear next step', d: 'Say whether to call, send a message or request an appointment, and what happens after. One path beats five buttons.' },
        { t: 'Calm, readable design', d: 'Someone reading about their health may be worried. Generous space, large text and a quiet palette help them take things in.' },
        { t: 'A way to manage it', d: 'Content, people and listings change all the time. A separate admin area keeps those changes out of the public pages.' },
        { t: 'Easy on a phone', d: 'Plenty of people look up a clinic on their phone, between other things. Hours, location and a call button must be in reach.' },
      ],
    },
    cases: [{
      slug: '05', eyebrow: 'A real wellness platform · Australia', h2: ['What we built', 'in health.'],
      body: ['Canwell is a health and wellness platform in Australia, built to help people take ownership of their health. It isn’t a clinic. It has users, practitioners and content to manage, and it needed a public website plus a solid admin portal. We designed and built both in 8 weeks.', 'What carries over to a clinic: a public site that explains the offer, and a separate portal where the team manages people and content. What doesn’t: patient records and online booking weren’t part of the Canwell build, and we’d scope them separately.'],
      built: ['A public site around the “Own Your Health” idea', 'Service categories with clear calls to action', 'A separate admin portal at its own address', 'Admin views over users, practitioners and platform data'],
      changed: 'Canwell went live with a presence to match the platform’s ambition. The admin portal removed manual processes and gave operations room to scale, and the public site built credibility and drove sign-ups from day one.',
    }],
    reviews: { eyebrow: 'Google reviews', h2: ['What clients', 'wrote.'], lead: 'Our profile holds two Google reviews, from a US real estate and investing business and a Philippine branding studio. Neither is a health business, so treat them as a view of our service.' },
    price: {
      eyebrow: 'Price and timeline', h2: ['Practice site', 'or platform.'], plans: 'split',
      split: { site: ['A practice website', '7-day Starter to Pro'], custom: ['Site and admin portal', 'Custom, quoted per project'], customLine: 'A public site plus a portal for your team, priced once we know what the portal must manage. Canwell’s site and portal took 8 weeks.', offer: 'Custom clinic website and admin portal' },
      body: ['For a small practice, the website alone fits a 7-day package: {starter} for 5 pages, {growth} for 8 with a blog, {pro} for 10 or more. A platform with an admin portal is custom, at {customRange}.'],
    },
    also: { label: 'See the 7-day packages', href: '/lp/7-day-website' },
    faqH: 'Clinic website questions.',
    faq: [
      { q: 'How much does a clinic website cost?', a: 'Our 5-page practice site is {starter}. The 8-page version with a blog is {growth}. More pages are {page} each, care plans start at {care}, and anything with an admin portal is quoted at {customRange}.' },
      { q: 'Have you built a website for a clinic?', a: 'Not a clinic as such. Canwell, in Australia, is a health and wellness platform, and the closest thing we have. We’d rather say so than stretch the claim.' },
      { q: 'Can patients book appointments online?', a: 'Online booking wasn’t part of Canwell’s build. If you want it, we’d scope it as extra work and give you a price before we start.' },
      { q: 'Do you handle health privacy rules?', a: 'We make no compliance claims. Tell us which rules apply to your practice, and we’ll build to your brief. Please check the legal side with your own adviser.' },
      { q: 'How long will it take?', a: 'A package site is live 7 business days after your content arrives. A public site plus admin portal, like Canwell’s, took 8 weeks.' },
    ],
    related: [
      { href: '/work/05', label: 'The Canwell case study' },
      { href: '/services/web-app-development', label: 'Custom web apps and portals' },
      { href: '/services/web-design', label: 'Web design for your public site' },
      { href: '/blog/ux-mistakes-killing-conversions', label: 'Mistakes that cost websites visitors' },
    ],
    end: { h: 'Start with what you have.', body: 'Tell us what your team still does by hand, or send the site you have. In 15 minutes on Google Meet, we’ll say what to build first.', label: 'Book my free 15-minute website check' },
    og: { eyebrow: 'Clinic and wellness websites · Case: Canwell', title: 'Clinic website design with an admin portal.', meta: 'Public site · Admin portal · From {starter}' },
  },
  'web-design-for-roofers': {
    title: 'Roofing Website Design That Gets the Call | Fazed Digital',
    description: 'Roofing website design with a tap-to-call button, a photo gallery and a page per job type. Built for a Utah framing and roofing contractor. From {starter}.',
    crumb: 'Websites for roofers', name: 'Roofing website design', serviceType: 'Roofing company website design',
    areaServed: ['United States', 'Australia', 'Philippines'],
    eyebrow: 'For roofers and roofing companies · English-speaking markets',
    h1: ['Roofing website design.', 'Get found. Get the call.'],
    lead: 'Roofing website design comes down to one moment: a homeowner looks at a ceiling stain or a loose ridge cap, searches on a phone and picks who to ring. A roofer website should win that moment with a big call button, real photos and a clear service area. Packages for a roofing company website start at {starter}.',
    ghost: 'See the Utah trade site',
    needs: {
      eyebrow: 'Before the phone rings', h2: ['What a roofer site', 'needs.'],
      items: [
        { t: 'A call button that stays put', d: 'On a phone, the number should sit on screen while the visitor scrolls. Nobody wants to hunt for it with a leak over their head.' },
        { t: 'Real roofs, photographed', d: 'Photos of your own jobs, taken from the ground and from the ridge. Stock shingles tell a homeowner nothing about who will turn up.' },
        { t: 'One page per job type', d: 'Re-roofs, repairs, metal and flat roofs are different searches with different worries. Each deserves its own page, in your words.' },
        { t: 'The towns you cover', d: 'List them. A homeowner two towns over should be able to tell in a glance whether you come out to them.' },
        { t: 'Reviews beside the quote button', d: 'A short line from a past customer, right where the visitor decides, beats a wall of praise on a page nobody opens.' },
        { t: 'Quick on a weak signal', d: 'Some people check from the yard or the attic, where signal can be thin. Small images and a light page mean it opens before they give up.' },
      ],
    },
    cases: [{
      slug: '01', eyebrow: 'Roofing in the real world · Utah', h2: ['A roofing page,', 'inside a trade site.'],
      body: ['A Framing Company is a Utah framing contractor. Wood framing and concrete are two of its trades, and roofing is the third. On the site we built, roofing has its own service page, so a visitor who needs a roof lands on a page about roofs.', 'That page sits beside a gallery of finished builds across Utah, so the work does the talking.'],
      built: ['A dedicated roofing service page, next to framing and concrete', 'A gallery of completed Utah projects for visitors to scroll through', 'Past-client testimonials near the points where people decide', 'WordPress pages the crew edits without calling a developer'],
      changed: 'A site the company now uses when it pitches for work. Not long after launch, enquiries from contractors and developers rose, and some of them came through search.',
    }],
    reviews: { eyebrow: 'Google reviews', h2: ['In their', 'own words.'], lead: 'Two Google reviews, one from a US real estate and investing business and one from a Philippine design studio. They describe working with us, so read them as a note on the process and the people.' },
    price: {
      eyebrow: 'Price and timeline', h2: ['Price', 'and timing.'], plans: 'seven',
      body: ['Most roofing company websites fit a 7-day package. {starter} covers 5 pages and 2 revision rounds, {growth} adds a blog and 8 pages, and {pro} is for 10 or more.', 'The clock starts when your content is in on Day 1, and we need feedback within 24 hours at each review. If we miss it on our side, you get 20% off. A bigger project, like the Utah build, ran 6 weeks and is quoted once we know what you need.'],
    },
    also: { label: 'Compare the 7-day packages', href: '/lp/7-day-website' },
    faqH: 'Questions roofers ask.',
    faq: [
      { q: 'How much does a roofer website cost?', a: '{starter} for 5 pages with a quote form and 2 revision rounds, or {growth} for 8 pages with a blog. Extra pages cost {page} each and care plans start from {care}. Larger custom work is {customRange}.' },
      { q: 'Do I need a separate page for every kind of roof?', a: 'Not for every kind, but for each job you want more of. Someone searching for a roof repair and someone replacing a whole roof worry about different things, so give each a page.' },
      { q: 'Can I update the photos myself?', a: 'Yes, if the site is on WordPress. The Utah contractor’s team adds projects and edits pages on its own. Fresh photos after each job keep the gallery honest.' },
      { q: 'Can you promise me a Google ranking?', a: 'No one can promise that, and we won’t. A clear page per job and your towns spelled out give search something to work with. Local ranking also leans on your Google Business Profile and reviews.' },
      { q: 'Where are you based?', a: 'Iligan City, Philippines. We work online with clients in the USA, Australia and the Philippines, and set up calls at an hour that works on both ends.' },
    ],
    related: [
      { href: '/work/01', label: 'How we built A Framing Company’s roofing page' },
      { href: '/web-design-for-contractors', label: 'Websites for contractors' },
      { href: '/blog/local-seo-small-business-guide', label: 'Local SEO for small business' },
      { href: '/services/web-design', label: 'Web design, start to finish' },
    ],
    end: { h: 'Let’s look at your roof pages.', body: 'Send your site link, or tell us there isn’t one. In 15 minutes on Google Meet we’ll show you what a homeowner sees first and what we’d fix.', label: 'Book my free 15-minute website check' },
    og: { eyebrow: 'Roofing websites · Case: A Framing Company, Utah', title: 'Roofing website design. Get the call.', meta: 'Call button · Photo gallery · From {starter}' },
  },

  'web-design-for-plumbers': {
    title: 'Plumber Website Design That Gets You Calls | Fazed Digital',
    description: 'Plumber website design built around tap-to-call, your service area and photos of finished jobs. A real trade client and a concept site. From {starter}.',
    crumb: 'Websites for plumbers', name: 'Plumber website design', serviceType: 'Plumbing company website design',
    areaServed: ['United States', 'Australia', 'Philippines'],
    eyebrow: 'For plumbers and plumbing companies · English-speaking markets',
    h1: ['Plumber website design.', 'Make the call button obvious.'],
    lead: 'Plumber website design starts with the worst moment of someone’s day: water on the kitchen floor, a drain that won’t clear, a phone in one hand. A plumbing website has to let them ring you in one tap and see that you cover their area. Plumbing company websites from us start at {starter}.',
    ghost: 'See the trade site we built',
    needs: {
      eyebrow: 'For the wet-floor search', h2: ['What a plumber site', 'needs.'],
      items: [
        { t: 'Tap to call, everywhere', d: 'A number in the header, one in the middle of the page and one at the bottom, each a single tap on a phone. Anyone searching in a panic won’t copy digits.' },
        { t: 'Your areas, named', d: 'Suburbs, towns or postcodes, in plain text. Someone with a burst pipe wants to know fast whether you come to their street.' },
        { t: 'The job, shown', d: 'Before-and-after photos of real repairs show what you do better than a paragraph about quality.' },
        { t: 'Pages by problem', d: 'Leaking taps, blocked drains and hot water systems are separate worries. A page for each lets people land on their own problem.' },
        { t: 'A form for the quiet hours', d: 'Not everyone can ring. A short form that asks what’s wrong and where lets them reach you anyway, and tells them when to expect a reply.' },
        { t: 'Light enough for a basement', d: 'Signal under a house or in a laundry room can be patchy. Keep images small and the page quick.' },
      ],
    },
    cases: [
      {
        slug: '01', eyebrow: 'A real trade client · Utah', h2: ['A trade client,', 'a site that proves it.'],
        body: ['A Framing Company is a Utah contractor with three trades: wood framing, concrete and roofing. With no portfolio on the old site, sharper-looking competitors kept winning the bids. We rebuilt it on WordPress in 6 weeks.', 'The lesson carries over to any trade: people look at your work first, and the site is where they look.'],
        built: ['A service page for each of the company’s three trades', 'A project gallery that shows finished work, not promises', 'Testimonials set where a visitor is making up their mind', 'A layout that reads well on a phone, built for people on the move'],
        changed: 'The site became something the company points to in a pitch. After launch, enquiries from contractors and developers went up, with some arriving from search.',
      },
      { slug: '', concept: 'tapswitch', eyebrow: 'Concept · Plumber and electrician', h2: ['Tap & Switch,', 'built for the urgent call.'], body: ['Tap & Switch is a fictional plumber and electrician brand we built in Framer as a concept. It has a big tap-to-call button, a before-and-after slider of recent jobs you can drag, and suburb chips that show the service area at a glance.'], built: [], changed: '' },
    ],
    reviews: { eyebrow: 'Google reviews', h2: ['From people', 'we’ve built for.'], lead: 'Here are two Google reviews: a US real estate and investing business owner and the head of a Philippine branding studio. They’re about how we work with clients, so treat them as that.' },
    price: {
      eyebrow: 'Price and timeline', h2: ['What it', 'costs.'], plans: 'seven',
      body: ['A plumbing company website works well as a 7-day package. {starter} gives you 5 pages and 2 revision rounds. {growth} is 8 pages plus a blog, and {pro} is 10 pages or more.', 'The week begins once we have your details and photos on Day 1, and we ask for feedback inside 24 hours at each review. Miss it on our side and you get 20% off. A larger build, like the Utah contractor’s, took 6 weeks.'],
    },
    also: { label: 'See the three 7-day packages', href: '/lp/7-day-website' },
    faqH: 'Questions plumbers ask.',
    faq: [
      { q: 'How much does a plumbing website cost?', a: '{starter} for a 5-page site with a contact form and 2 revision rounds, {growth} for 8 pages and a blog. Each extra page is {page}, care plans start from {care}, and custom systems run {customRange}.' },
      { q: 'Can the site take after-hours messages?', a: 'It can take a message at any hour through a form, and you reply when you’re free. Whether you answer at night is up to you, and your site should only say what you really do.' },
      { q: 'Do I need a page for every suburb?', a: 'Usually not. List the areas you serve on one clear page first. Add a page for a suburb only when you can say something real about work there.' },
      { q: 'How do I show my work?', a: 'With photos of finished jobs, ideally before and after. We built a slider for the Tap & Switch concept so visitors can drag between the two.' },
      { q: 'Do you work with plumbers outside the Philippines?', a: 'Our clients are in the USA, Australia and the Philippines, and we work online from Iligan City. When a call helps, we pick a time that fits your day and ours.' },
    ],
    related: [
      { href: '/work/01', label: 'A Framing Company: the full case' },
      { href: '/framer', label: 'More Framer concept sites' },
      { href: '/blog/tradie-websites-australia', label: 'Tradie websites in Australia' },
      { href: '/blog/contact-page-design', label: 'Contact page design that gets used' },
    ],
    end: { h: 'Start with a quick check.', body: 'Share your current site, or say you don’t have one. On a 15-minute Google Meet call we’ll tap through it as a stressed customer would and tell you what we find.', label: 'Book my free 15-minute website check' },
    og: { eyebrow: 'Plumber websites · A Framing Company · Tap & Switch concept', title: 'Plumber website design. Tap to call.', meta: 'Call button · Service area · From {starter}' },
  },

  'web-design-for-electricians': {
    title: 'Electrician Website Design That Builds Trust | Fazed Digital',
    description: 'Electrician website design that puts your license, your work and your service area up front. Built for a Utah trade client, plus a concept. From {starter}.',
    crumb: 'Websites for electricians', name: 'Electrician website design', serviceType: 'Electrical contractor website design',
    areaServed: ['United States', 'Australia', 'Philippines'],
    eyebrow: 'For electricians and electrical contractors · English-speaking markets',
    h1: ['Electrician website design.', 'Show you’re the safe choice.'],
    lead: 'Electrician website design is mostly about trust. People let you into their walls and their fuse boards, so your site has to show who you are and what you’re licensed to do before they pick up the phone. An electrician website or electrical contractor website from us starts at {starter}.',
    ghost: 'See the work first',
    needs: {
      eyebrow: 'Trust first', h2: ['What an electrician site', 'needs.'],
      items: [
        { t: 'License details in view', d: 'Put your license number and what it covers near the top, where a careful buyer looks. If they have to go hunting, some won’t bother.' },
        { t: 'Home or business, said plainly', d: 'Residential and commercial buyers want different things. Say which you take on, or give each its own page.' },
        { t: 'Safety in plain words', d: 'One honest paragraph on how you work safely. A homeowner doesn’t need jargon, just a sign that you take it seriously.' },
        { t: 'The people who’ll turn up', d: 'A real photo and a first name beat a logo. Customers feel better about a stranger they’ve already seen.' },
        { t: 'A quote form that asks well', d: 'Ask what needs doing, where and how soon. A clear form gets a better first reply than a bare contact box.' },
        { t: 'Made for a phone', d: 'Some of those searches start next to a tripped breaker, phone in hand. Fast loading and a visible number matter.' },
      ],
    },
    cases: [
      {
        slug: '01', eyebrow: 'Client work · Utah', h2: ['One site,', 'more than one buyer.'],
        body: ['A Framing Company works on residential and commercial builds, so its site has to speak to contractors, developers and homeowners at once. We split it by audience and by trade, and built it on WordPress in 6 weeks.', 'That’s the same problem an electrician has when homeowners and builders both land on one site.'],
        built: ['Separate pages for each of the company’s trades', 'A gallery of finished Utah projects to back up each claim', 'Client testimonials placed beside the decisions they support', 'A WordPress site the team keeps current themselves'],
        changed: 'A site the team now leans on when pitching. Soon after launch, enquiries from contractors and developers increased, some of them via search.',
      },
      { slug: '', concept: 'tapswitch', eyebrow: 'Concept · Plumber and electrician', h2: ['Tap & Switch,', 'with the licences up front.'], body: ['Tap & Switch is a concept for a fictional plumber and electrician brand, built by us in Framer. It includes a licences panel, a quote form, a big tap-to-call button and a slider you drag to compare a job before and after.'], built: [], changed: '' },
    ],
    reviews: { eyebrow: 'Google reviews', h2: ['Two clients,', 'on Google.'], lead: 'Two Google reviews follow, from a US real estate and investing business and a Philippine branding studio. Both speak to what working with us is like.' },
    price: {
      eyebrow: 'Price and timeline', h2: ['Cost', 'and time.'], plans: 'seven',
      body: ['Many electrician sites fit a 7-day package. {starter} is 5 pages with 2 revision rounds, {growth} is 8 pages and a blog, and {pro} is 10 or more pages.', 'We start the count on Day 1 once your content is in, and we need your feedback within 24 hours at each review. If the delay is on our side, 20% comes off. A fuller build such as the Utah site took 6 weeks and is quoted after we hear what you need.'],
    },
    also: { label: 'Read about the 7-day website', href: '/lp/7-day-website' },
    faqH: 'Questions electricians ask.',
    faq: [
      { q: 'How much does an electrician website cost?', a: '{starter} for 5 pages with a quote form and 2 revision rounds, {growth} for 8 pages and a blog. Extra pages are {page} each, care starts from {care}, and custom builds are {customRange}.' },
      { q: 'Where should my license number go?', a: 'Near the top and again beside the quote form. We can also give it its own panel, as we did in the Tap & Switch concept.' },
      { q: 'Should I split residential and commercial work?', a: 'If the two buyers want different things, yes. A homeowner and a site manager ask different questions, and each should find their answer without scrolling past the other’s.' },
      { q: 'Can reviews go on the site?', a: 'Yes. Put short, real ones next to the quote form, and ask happy customers on Google as you go. Our guide on getting more Google reviews shows how.' },
      { q: 'Do you build for electricians outside the Philippines?', a: 'We work online from Iligan City with clients in the USA, Australia and the Philippines. Calls go in a slot we agree on together.' },
    ],
    related: [
      { href: '/work/01', label: 'Read the Utah contractor case' },
      { href: '/framer', label: 'More Framer concept sites' },
      { href: '/blog/get-more-google-reviews', label: 'Getting more Google reviews' },
      { href: '/lp/7-day-website', label: 'The 7-day website package' },
    ],
    end: { h: 'Let’s check your first impression.', body: 'Send us your site or say you don’t have one. We’ll spend 15 minutes on Google Meet looking at it as a nervous homeowner would, then tell you what we’d change.', label: 'Book my free 15-minute website check' },
    og: { eyebrow: 'Electrician websites · A Framing Company · Tap & Switch concept', title: 'Electrician website design. Show the license.', meta: 'License panel · Quote form · From {starter}' },
  },
};

export const tradePages: Record<string, TradePage> = deep(pages);

// Short <title> tags for blog posts whose headline runs past ~60 characters (Google cuts them off).
// The on-page H1 keeps the full headline; this map lives outside the blog arrays on purpose.
export const seoTitles: Record<string, string> = {
  'image-optimisation-small-business': 'Image Optimisation for Small Business Websites',
  'link-building-small-business': 'Link Building for Small Businesses: Earn Real Backlinks',
  'technical-seo-small-business': 'Technical SEO for Small Businesses: Fixes That Matter',
  'website-maintenance-guide': 'Website Maintenance: What It Costs and Why It Matters',
  'website-accessibility-guide': 'Website Accessibility for Small Businesses: How to Start',
  'schema-markup-small-business': 'Schema Markup for Small Businesses: Get More Clicks',
  'web-hosting-small-business-guide': 'Web Hosting for Small Businesses: How to Choose a Plan',
  'homepage-copywriting-that-sells': 'Homepage Copywriting That Turns Visitors Into Customers',
  'website-navigation-design': 'Website Navigation Design: Menus Visitors Understand',
  'visual-hierarchy-web-design': 'Visual Hierarchy in Web Design: Guide the Eye to Action',
  'on-page-seo-checklist': 'On-Page SEO Checklist for Small Business Websites',
  'contact-page-design': 'Contact Page Design That Turns Visitors Into Enquiries',
  'brand-voice-guide': 'Brand Voice for Small Businesses: How to Define Yours',
  'how-to-choose-web-design-agency-philippines': 'How to Choose a Web Design Agency in the Philippines',
  'google-business-profile-optimization': 'Google Business Profile Optimisation: 10 Steps',
  'google-analytics-4-small-business': 'Google Analytics 4 for Small Businesses: What to Track',
  'get-more-google-reviews': 'How to Get More Google Reviews: A Practical Guide',
  'seo-for-new-websites': 'SEO for New Websites: How to Rank From Zero',
  'mobile-first-web-design': 'Mobile-First Web Design: Why Phones Come First',
  'keyword-research-small-business': 'Keyword Research for Small Businesses: Terms That Win',
  'brand-colours-guide': 'How to Choose Brand Colours for a Small Business',
  'compete-with-larger-competitors': 'How Small Businesses Can Compete With Bigger Rivals',
  'small-business-website-checklist': 'Small Business Website Checklist: 15 Must-Haves',
  'logo-design-small-business': 'Logo Design for Small Businesses: What Actually Works',
  'local-seo-small-business-guide': 'Local SEO for Small Businesses: Get Found on Google Maps',
  'client-testimonials-strategy': 'How to Collect and Use Client Testimonials',
  'website-speed-fixes': 'Why Is My Website So Slow? 7 Causes and Fixes',
  'facebook-page-vs-website': 'Facebook Page vs Website: Why PH Businesses Need Both',
  // CTR pass 2026-12-03 (Search Console, 31 Aug–30 Nov): pages showing on Google pages 2–3 with 0 clicks,
  // retitled to match the searches they already appear for.
  'payment-gateway-philippines-gcash': 'GCash Payment Gateway and API Integration for Websites', // "gcash payment gateway api" pos 14, "gcash api integration" pos 19
  'astro-vs-nextjs-agencies': 'Astro vs Next.js: When to Use Each, From a Team Using Both', // "astro vs next.js" pos 21; old tag said "in 2025"
  'magento-to-prestashop-migration': 'Magento to PrestaShop Migration: A Real Store Move', // "magento to prestashop" pos 17
};

// Meta descriptions that replace the excerpt in search results (the on-page deck keeps the excerpt).
// Same CTR pass; every claim is in the post body.
export const seoDescriptions: Record<string, string> = {
  'payment-gateway-philippines-gcash': 'To accept GCash on your website you need a gateway, not a QR code. PayMongo, Xendit, DragonPay and Paynamics compared, and what API integration involves.',
  'astro-vs-nextjs-agencies': 'Astro for marketing sites and blogs, Next.js for apps with logins and live data. How the two compare on speed, SEO, hosting, upkeep and hiring.',
  'magento-to-prestashop-migration': 'How a Magento to PrestaShop migration works: data audit, a parallel build, staged moves of products, customers and orders, and redirects that keep rankings.',
};

// Owner notes: a short aside at the top of a post that ranks for developer searches, so the business owners who land
// there get a next step (Search Console 2026-12-09: astro-vs-nextjs-agencies, 954 impressions at ~pos 10, 1 click).
// Outside the blog arrays on purpose. The price pair renders as "$499 (₱19,999)" for the geo swap.
export const ownerNotes: Record<string, { lead: string; body: string }> = {
  'astro-vs-nextjs-agencies': {
    lead: 'Running a business, not picking a framework?',
    body: 'You don’t need to choose. We pick the right build for your site and have it live in 7 days.',
  },
};

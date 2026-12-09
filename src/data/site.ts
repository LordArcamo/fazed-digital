export const SITE_URL = 'https://www.fazeddigital.com';
export const FOUNDED = 2022;
export const BUILD_YEAR = new Date().getFullYear();
export const YEARS = BUILD_YEAR - FOUNDED; // computed at build (4 in 2026)
export const NAP = {
  name: 'Fazed Digital',
  email: 'info@fazeddigital.com',
  phone: '+63 952 402 7946',
  tel: '+639524027946', // owner changed the PH number 2026-12-09 (was +63 906 825 3451)
  phoneUS: '+1 302-405-2423', // shown to everyone outside the Philippines (geo script in Base.astro)
  telUS: '+13024052423',
  city: 'Iligan City', region: 'Lanao del Norte', country: 'Philippines', countryCode: 'PH', postal: '9200', // owner-confirmed 2026-10-19; no street address (no client office yet)
  hours: 'Mon–Fri 8:30am–5:00pm PHT',
  coords: '8.2280° N 124.2452° E',
  lat: 8.228, lon: 124.2452,
};
// copy/socials.md (verified 2026-10-16), plus the Google Business Profile (2026-12-09).
export const SOCIALS = [
  { label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61557960053584' },
  { label: 'Instagram', href: 'https://www.instagram.com/fazedddigital/' },
  // Google Business Profile, live 2026-12-09 (owner's share link maps.app.goo.gl/afZkkPABW5X337BN6); the cid URL is the stable form
  { label: 'Google', href: 'https://maps.google.com/?cid=12795459600819537603' },
];
// The 15-minute call: Fazed's Google Calendar appointment schedule (/audit and /quiz book through it).
export const BOOK = 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ2L1Fs1oTiHh8854mrEVtm_ny4BEhlyi5Pg-jdTsutFOInmrjHh4L-gxqLYqq_eM8pcUqxot6PF';
export const abs = (path: string) => new URL(path, SITE_URL).toString().replace(/(?<!:\/)\/$/, (m) => (path === '/' ? m : ''));

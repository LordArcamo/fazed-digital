// Consent banner: GA4 (G-FL744H1NJ7) and Microsoft Clarity load only after "Accept analytics". Vercel Analytics is cookieless.
const KEY = 'fz-consent';
const GA = 'G-FL744H1NJ7';
// Microsoft Clarity heatmaps + session replays. Off until the owner pastes the project id (clarity.microsoft.com → Settings → Overview).
// Loads only after "Accept analytics", like GA. Clarity masks form inputs by default.
const CLARITY = '';
let gaLoaded = false;
let clarityLoaded = false;
function loadClarity() {
  if (clarityLoaded || !CLARITY) return;
  clarityLoaded = true;
  const w = window as any;
  w.clarity = w.clarity || function () { (w.clarity.q = w.clarity.q || []).push(arguments); };
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.clarity.ms/tag/${CLARITY}`;
  document.head.appendChild(s);
}
function loadGA() {
  if (gaLoaded) return;
  gaLoaded = true;
  const w = window as any;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function () { w.dataLayer.push(arguments); };
  w.gtag('js', new Date());
  w.gtag('config', GA, { anonymize_ip: true }); // sends the first page view; GA's history tracking counts ClientRouter navigations
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA}`;
  document.head.appendChild(s);
}
let stopWait: (() => void) | null = null;
export function initCookies() {
  const el = document.getElementById('cookie');
  const v = localStorage.getItem(KEY);
  if (v === 'granted') { loadGA(); loadClarity(); }
  if (!el) return;
  // waits for the first scroll (or 4s) so it never covers the first screen's buttons; GA stays off until consent either way
  stopWait?.();
  if (!v && !document.documentElement.classList.contains('record')) {
    const show = () => { stopWait?.(); if (!localStorage.getItem(KEY)) el.hidden = false; };
    const t = setTimeout(show, 4000);
    addEventListener('scroll', show, { passive: true });
    stopWait = () => { clearTimeout(t); removeEventListener('scroll', show); stopWait = null; };
  }
  if (el.dataset.bound) return;
  el.dataset.bound = '1';
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-consent]');
    if (!b) return;
    const c = b.dataset.consent!;
    localStorage.setItem(KEY, c);
    if (c === 'granted') { loadGA(); loadClarity(); }
    const toast = el.querySelector('.ck-toast');
    if (toast) toast.textContent = 'Got it. You can change this any time in the footer.';
    el.querySelector('.ck-btns')?.setAttribute('hidden', '');
    setTimeout(() => { el.hidden = true; el.querySelector('.ck-btns')?.removeAttribute('hidden'); if (toast) toast.textContent = ''; }, 2400);
  });
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('[data-cookie-settings]')) { el.hidden = false; (el.querySelector('button') as HTMLElement)?.focus(); }
    const a = t.closest<HTMLAnchorElement>('a[href^="tel:"], a[href^="mailto:"]');
    if (a) (window as any).gtag?.('event', a.protocol === 'tel:' ? 'phone_click' : 'email_click', { page_path: location.pathname });
  });
}

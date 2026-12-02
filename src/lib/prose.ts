// Render-time polish for Rankpilot articles (src/data/rankpilot/*.json), applied in blog/[slug].astro.
// Rankpilot's HTML comes from a rich-text editor: tables with <p> in every cell and the header row inside
// <tbody>, bare <img> tags on r2.dev (unreachable from many PH networks), its own "Table of Contents"
// (our page already has a sticky one), internal links with target=_blank + nofollow. This turns it into
// markup our .prose styles can set properly. Pure string work, so it runs at build time with no DOM.

const SITE = 'https://www.fazeddigital.com';
const strip = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/** r2.dev and other remote images go through Vercel's image optimizer on our own domain (astro.config imagesConfig). */
export function proxied(src: string, w: number) {
  return `/_vercel/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;
}

function table(inner: string): string {
  let t = inner.replace(/<colgroup>[\s\S]*?<\/colgroup>/gi, '').replace(/\s(colspan|rowspan)="1"/gi, '');
  // a cell holding one paragraph becomes plain cell text
  t = t.replace(/<(t[hd])([^>]*)>\s*<p>([\s\S]*?)<\/p>\s*<\/\1>/gi, '<$1$2>$3</$1>');
  // first row of <th> → <thead>
  let heads: string[] = [];
  t = t.replace(/^\s*(<tbody>)?\s*<tr>((?:\s*<th[^>]*>[\s\S]*?<\/th>)+)\s*<\/tr>/i, (_m, tb, cells) => {
    heads = [...String(cells).matchAll(/<th[^>]*>([\s\S]*?)<\/th>/gi)].map((m) => strip(m[1]));
    return `<thead><tr>${String(cells).replace(/<th(?![^>]*scope)/gi, '<th scope="col"')}</tr></thead>${tb ?? ''}`;
  });
  // label each cell with its column header so phones can show rows as stacked cards
  if (heads.length) {
    t = t.replace(/<tr>([\s\S]*?)<\/tr>/gi, (row, cells) => {
      if (/<th/i.test(cells)) return row;
      let i = 0;
      return `<tr>${String(cells).replace(/<td([^>]*)>/gi, (_c, a) => `<td${a} data-label="${attr(heads[i++] ?? '')}">`)}</tr>`;
    });
  }
  const cls = heads.length === 2 ? 'tbl tbl-2' : 'tbl';
  return `<div class="${cls}" role="region" tabindex="0" aria-label="${attr(heads.join(', ') || 'Table')}"><table>${t}</table></div>`;
}

export function enhanceRankpilot(html: string, { dev = false } = {}): string {
  let h = String(html);
  // their in-article TOC: our sticky "On this page" already lists every H2
  h = h.replace(/<h2>\s*(Table of Contents|Contents|In this article)\s*<\/h2>\s*<(ul|ol)>[\s\S]*?<\/\2>/i, '');
  // empty paragraphs
  h = h.replace(/<p>\s*(&nbsp;)?\s*<\/p>/gi, '');
  // tables
  h = h.replace(/<table[^>]*>([\s\S]*?)<\/table>/gi, (_m, inner) => table(inner));
  // images → figure, served from our domain at three widths
  h = h.replace(/<img\s([^>]*?)\/?>/gi, (_m, a) => {
    const src = a.match(/src="([^"]+)"/i)?.[1] ?? '';
    const alt = a.match(/alt="([^"]*)"/i)?.[1] ?? '';
    if (!src) return '';
    const remote = /^https?:\/\//i.test(src) && !src.startsWith(SITE);
    const img = remote && !dev
      ? `<img src="${proxied(src, 1280)}" srcset="${[640, 960, 1280].map((w) => `${proxied(src, w)} ${w}w`).join(', ')}" sizes="(min-width: 1100px) 720px, 92vw" alt="${alt}" loading="lazy" decoding="async">`
      : `<img src="${src}" alt="${alt}" loading="lazy" decoding="async">`;
    return `<figure class="fig">${img}</figure>`;
  });
  // "Pro tip:" paragraphs → callout
  h = h.replace(/<p>\s*<strong>\s*(Pro tip|Tip|Note|Key takeaway)\s*:?\s*<\/strong>\s*:?\s*/gi, (_m, label) => `<p class="tip"><strong>${label}</strong> `);
  // internal links: same tab, followed; external: new tab is fine, keep nofollow off our own pages only
  h = h.replace(/<a\s([^>]*href="https:\/\/www\.fazeddigital\.com([^"]*)"[^>]*)>/gi, (_m, _a, path) => `<a href="${path || '/'}">`);
  // references list: <li><p><a>…</a></p></li> → <li><a>…</a></li>
  h = h.replace(/<li>\s*<p>([\s\S]*?)<\/p>\s*<\/li>/gi, '<li>$1</li>');
  h = h.replace(/(<h2>\s*(References|Sources)\s*<\/h2>\s*)<ul>/i, '$1<ul class="refs">');
  return h;
}

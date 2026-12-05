// GL controller: owns the field across ClientRouter swaps, maps page sections to formations.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createField, type Field } from './field';
import { TIERS } from './tiers';
import * as F from './formations';
import { Watchdog } from './watchdog';
import type { RulerSpec } from './runtime-geo';
import { bus } from '../lib/bus';
import type { Gate } from '../boot/gpu';
import type { Flags } from '../boot/flags';

gsap.registerPlugin(ScrollTrigger);
const html = document.documentElement;
const ILIGAN: [number, number] = [8.228, 124.2452];

type Rect = { left: number; top: number; width: number; height: number };
const rectOf = (el: Element | null): Rect | null => {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
};

// data cache
const cache = new Map<string, Promise<ArrayBuffer>>();
const bin = (name: string) => {
  if (!cache.has(name)) cache.set(name, fetch(`/formations/${name}.bin`).then((r) => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }));
  return cache.get(name)!;
};

export async function start(g: Gate, flags: Flags) {
  const canvas = document.getElementById('field') as HTMLCanvasElement | null;
  if (!canvas || g.tier === 't0' || !g.backend) return null;
  const spec = { ...TIERS[g.tier] };
  const field = await createField(canvas, g.backend, spec);
  const u = field.u;
  bus.field = field;
  (window as any).__field = {
    ripple: (x: number, y: number, a = 1) => field.ripple(x, y, a),
    signal: () => { field.ripple(innerWidth / 2, innerHeight / 2, 1.2); },
    info: () => ({ backend: field.backend, n: field.n, tier: g.tier, timings: field.timings, formation: field.current()?.id }),
  };
  const desktop = () => innerWidth >= 1024 && matchMedia('(pointer: fine)').matches;
  const record = flags.record;

  const view = (): F.View => {
    const c = document.querySelector('.container');
    const pitch = innerWidth >= 768 ? 24 : 16;
    let originX = 0;
    if (c) originX = c.getBoundingClientRect().left + parseFloat(getComputedStyle(c).paddingLeft);
    return { w: innerWidth, h: innerHeight, pitch, originX };
  };
  const scrollY = () => (bus.lenis ? bus.lenis.scroll : window.scrollY);

  /** move a viewport formation into page space + focus layer so it scrolls with its section */
  // focus-layer anchor: the attached formation follows this element (works for sticky ones too)
  let anchorEl: Element | null = null, anchorTop0 = 0, anchorSy0 = 0;
  const attach = (f: F.Formation, el?: Element | null) => {
    const sy = scrollY();
    anchorEl = el ?? null;
    anchorTop0 = el ? el.getBoundingClientRect().top : 0;
    anchorSy0 = sy;
    for (let i = 0; i < f.visible; i++) {
      const o = i * 4;
      if (f.alpha[i] < 0) continue; // dust stays viewport-fixed
      if (f.data[o + 2] < 0.5) f.data[o + 2] = 2;
      f.data[o + 1] += sy;
    }
    return f;
  };

  /* ── formation builders ─────────────────────────────────────────────── */
  const n = field.n;
  let mask: F.Mask | null = null, glyphs: F.Glyphs | null = null, land: Uint8Array | null = null, word: ReturnType<typeof F.parseWordmark> | null = null;
  const shots = new Map<string, F.Shot>();
  const preload = async () => {
    const tasks: Promise<unknown>[] = [bin('mark-mask').then((b) => (mask = F.parseMask(b)))];
    // service pages: the ruler's case screens load with the mask, so the first GL frame is the poster's ruler (no blink)
    const rt = document.querySelector<HTMLElement>('[data-runtime]')?.dataset.runtime;
    if (rt) for (const b of (JSON.parse(rt) as RulerSpec).bars) if (b.kind === 'case') tasks.push(shot(b.slug).catch(() => null));
    await Promise.all(tasks);
    // the rest lazily, in idle time
    const later = () => {
      bin('glyphs8').then((b) => (glyphs = F.parseGlyphs(b))) // glyphs8: 8 glyphs since 2026-12-05 (Meta ads), new URL past the 7-day cache.catch(() => {});
      bin('globe').then((b) => (land = new Uint8Array(b))).catch(() => {});
      bin('wordmark').then((b) => (word = F.parseWordmark(b))).catch(() => {});
    };
    'requestIdleCallback' in window ? (window as any).requestIdleCallback(later, { timeout: 2000 }) : setTimeout(later, 500);
  };
  const shot = async (id: string) => {
    if (!shots.has(id)) shots.set(id, F.parseShot(await bin(`shot-${id}`)));
    return shots.get(id)!;
  };
  // lab silhouettes (/lab only): fetched on first need, the hero's active slot first
  const labs = new Map<string, F.Shot>();
  let labLoad: Promise<unknown> | null = null, labDone = false;
  const labIds = () => (document.querySelector<HTMLElement>('[data-imaged]')?.dataset.imaged || '').split(' ').filter(Boolean);
  const loadLabs = () => (labLoad ??= Promise.all(labIds().map((id) => bin(`lab-${id}`).then((b) => labs.set(id, F.parseShot(b))))).catch(() => {}).then(() => { labDone = true; }));

  const within = (el: Element | null | undefined, sel: string) => (el && (el.matches(sel) ? el : el.querySelector(sel))) || document.querySelector(sel);
  const build = (id: string, el?: Element | null): F.Formation | null => {
    const v = view();
    const vmin = Math.min(v.w, v.h);
    switch (id) {
      case 'mark': {
        const r = rectOf(document.getElementById('mark-poster'));
        if (!r || !mask) return F.lattice(v, n);
        return attach(F.mark(r, mask, n, v), document.getElementById('mark-poster'));
      }
      case 'lattice': {
        // the unfold ruler: one row of lime dots on the 12 column lines
        const cols = [...document.querySelectorAll('.ruler span:not(.ruler-pitch)')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0);
        const ry = cols[0] ? cols[0].top + cols[0].height / 2 : -1e4;
        const f = F.lattice(v, n, { lit: (x, y) => (Math.abs(y - ry) <= v.pitch / 2 && cols.some((c) => Math.abs(c.left - x) <= v.pitch / 2) ? 2 : 0) });
        // the lit row belongs to the ruler, so it scrolls away with it instead of staying on screen over the copy
        const ruler = cols[0] ? document.querySelector('.ruler') : null;
        if (ruler) {
          const sy = scrollY();
          anchorEl = ruler;
          anchorTop0 = ruler.getBoundingClientRect().top;
          anchorSy0 = sy;
          for (let i = 0; i < f.visible; i++) {
            const o = i * 4;
            if (f.data[o + 3] > 1.5) { f.data[o + 2] = 2; f.data[o + 1] += sy; }
          }
        }
        return f;
      }
      case 'work': case 'lab': return F.lattice(v, n);
      case 'slate': {
        const a = within(el, '[data-slate-anchor]') as HTMLElement | null;
        const r = rectOf(a);
        if (!a || !r) return F.lattice(v, n);
        if (!labDone) { loadLabs().then(() => { if (beat === 'slate' && labs.size) morph(build('slate', beatEl), 1.1, 'power3.out'); }); return F.lattice(v, n); }
        const lead = rectOf(a.querySelector('[data-slate-lead]'));
        const frames = [...a.querySelectorAll<HTMLElement>('[data-slate-box]')].map((b) => ({ id: b.dataset.slateBox!, kind: b.dataset.kind as F.SlateFrame['kind'], r: rectOf(b)! }));
        slateOn ||= labIds().slice(-1)[0] || '';
        return attach(F.slate(lead && lead.width > 0 ? lead : null, frames, labs.get(slateOn) ?? null, labs, n, v, r), a);
      }
      case 'pipeline8': {
        const a = within(el, '[data-pipe-anchor]') as HTMLElement | null;
        if (!a || v.w < 768) return F.lattice(v, n);
        const all = (s: string) => [...(el ?? document).querySelectorAll(s)].map(rectOf).filter((r): r is Rect => !!r && r.width > 0);
        pipeLit = bus.rm ? 8 : +(a.dataset.lit || 0);
        return attach(F.pipeline8(all('[data-pipe-node]'), all('[data-gate]'), all('[data-agent]'), all('[data-tool]'), pipeLit, n, v), a);
      }
      case 'pentagon': {
        const d = (el as HTMLElement | null | undefined)?.dataset ?? {};
        const fx = d.fx ? +d.fx : 0.7, fy = d.fy ? +d.fy : 0.53, fr = d.fr ? +d.fr : 0.17;
        const cx = desktop() ? v.w * fx : v.w / 2, cy = v.h * fy;
        const r = Math.min(v.w * fr, v.h * fr * 1.75, d.ftop ? cy - +d.ftop : Infinity);
        return F.pentagon({ x: cx, y: cy }, r, n, v, svcStep, glyphs ?? undefined, Math.min(240, r * 0.95), d.fdim ? +d.fdim : 1, d.fsides ? +d.fsides : 5);
      }
      case 'path4': {
        const r = rectOf(within(el, '[data-path-anchor]'));
        if (!r) return null;
        // stacked steps: the path runs down a narrow rail beside them, at their real height
        return attach(desktop() ? F.path4({ left: r.left, top: r.top - 40, width: r.width, height: 60 }, n, v) : F.path4({ left: r.left, top: r.top, width: 14, height: r.height }, n, v, true));
      }
      case 'globe': {
        const gel = within(el, '[data-globe]');
        const r = rectOf(gel);
        if (!r || !land) return null;
        const R = Math.min(r.width, r.height) * 0.46;
        globeC = { x: r.left + r.width / 2, y: r.top + r.height / 2 + scrollY() };
        globeR = R;
        return attach(F.globe({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, R, land, n, v, [ILIGAN, ...arcList().map((a) => a.to)]), gel);
      }
      case 'rings': {
        if (v.w < 768) return F.lattice(v, n);
        const r = rectOf(within(el, '[data-rings-anchor]'));
        if (!r) return null;
        ringsC = { x: r.left + r.width / 2, y: r.top + r.height / 2 + scrollY() };
        // data-rs: radius as a multiple of the viewport height (the about hero crops 140vh rings off the right edge)
        const rs = (el as HTMLElement | null)?.dataset?.rs;
        const R = rs && desktop() ? v.h * +rs : Math.min(vmin, r.width * (el?.matches?.('.a-hero') ? 0.85 : 1.25));
        return attach(F.rings({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, R, n, v, 4, person));
      }
      case 'node': {
        const r = rectOf(within(el, '[data-node-anchor]'));
        if (!r) return null;
        return attach(F.node({ x: r.left, y: r.top }, n, v));
      }
      case 'wordmark': {
        const r = rectOf(document.querySelector('[data-wordmark]'));
        if (!r || !word) return null;
        return attach(F.wordmark(r, word, n, v));
      }
      case 'shot': {
        const host = el as HTMLElement | null;
        const id = host?.dataset.shot;
        const frame = host?.querySelector('[data-shot-rect]') ?? host;
        if (!id || !frame) return F.lattice(v, n);
        const s = shots.get(id);
        if (!s) { shot(id).then(() => { if (beat === 'shot' && beatEl === host) resolveShot(host!); }); return null; }
        const r = rectOf(frame)!;
        return attach(F.shot(`shot-${id}`, r, s, n, v, spec.densify), frame);
      }
      case 'days7': {
        const a = within(el, '[data-days-anchor]');
        const r = rectOf(a);
        if (!r) return null;
        const isHero = !!a?.classList.contains('poster-days');
        return attach(F.days7(r, n, v, isHero ? -1 : 7, isHero ? r.top + 5 : r.top), a); // vertical rects (LP hero ≥1024) take the display branch
      }
      case 'runtime': {
        // service pages: the ruler. Bars and span are data attributes rendered from cases.ts; the case screens load
        // first (one 20 KB bin each), then the bars draw from W0 outward
        const a = within(el, '[data-runtime]') as HTMLElement | null;
        const r = rectOf(a);
        if (!a || !r || r.width < 1) return F.lattice(v, n);
        const spec = JSON.parse(a.dataset.runtime!) as RulerSpec;
        const missing = spec.bars.filter((b) => b.kind === 'case' && !shots.has(b.slug));
        if (missing.length) {
          Promise.all(missing.map((b) => shot(b.slug).catch(() => null))).then(() => { if (beat === 'runtime' && beatEl === el) morph(build('runtime', el), bus.rm ? 0 : 0.9, 'power3.out'); });
          return F.lattice(v, n);
        }
        return attach(F.runtime(r, spec, shots, n, v, v.w < 1024), a);
      }
      case 'meter': {
        // the run meter is desktop only (the phone layout drops it); it fills to the case in view
        const m = document.querySelector<HTMLElement>('[data-meter]');
        const r = rectOf(m);
        if (!m || !r || r.width < 1 || v.w < 1024) return F.lattice(v, n);
        const lit = +((el as HTMLElement | null)?.dataset.weeks || 0);
        return attach(F.meter(r, +(m.dataset.meter || 14), lit, n, v), m);
      }
      case 'scatter': return F.scatter(n, v);
      case 'flood': return F.lattice(v, n);
      default: return F.lattice(v, n);
    }
  };

  /* ── state ──────────────────────────────────────────────────────────── */
  let beat = '';
  let svcStep = 0, person = -1;
  let slateOn = '', slateT = 0, slateHold = 0, pipeLit = 0;
  const slateGo = (id: string) => {
    if (!id || id === slateOn || !labs.has(id)) return;
    slateOn = id; slateT = 0;
    if (beat === 'slate') morph(build('slate', beatEl), bus.rm ? 0 : 0.6, 'power2.out');
    document.dispatchEvent(new CustomEvent('fz:lab-active', { detail: id }));
  };
  let globeC = { x: 0, y: 0 }, globeR = 300, ringsC = { x: 0, y: 0 };
  let morphTween: gsap.core.Tween | null = null;
  let heroScrub = false;
  let heroP = 0;
  let markF: F.Formation | null = null, latF: F.Formation | null = null;
  const morph = (f: F.Formation | null, dur = 1.1, ease = 'power3.inOut', anchor?: [number, number]) => {
    if (!f) return;
    morphTween?.kill();
    field.target(f, anchor ? { anchor } : undefined);
    if (bus.rm) { u.uMorph.value = 1; morphTween = null; return; }
    morphTween = gsap.to(u.uMorph, { value: 1, duration: dur, ease });
  };
  let beatEl: Element | null = null;
  // data-fquiet on a section: hold the field at that brightness so the content leads (home services)
  const dimFor = (id: string, el?: Element | null) => {
    const q = (el as HTMLElement | null | undefined)?.dataset?.fquiet;
    return q ? +q : id === 'work' || id === 'flood' ? 0.35 : id === 'lab' ? 0.6 : 1;
  };
  const setBeat = (id: string, el?: Element | null) => {
    if (id === beat) { gsap.to(u.uDim, { value: dimFor(id, el), duration: 0.6 }); return; }
    const prev = beat;
    beat = id;
    beatEl = el ?? null;
    // per-beat uniforms
    gsap.to(u.uDim, { value: dimFor(id, el), duration: 0.6 });
    gsap.to(u.uBack, { value: id === 'globe' ? 1 : 0, duration: 0.6 });
    u.uLight.value = id === 'wordmark' && desktop() ? 1 : 0;
    field.setArcs(null);
    if (id === 'hero') {
      // back into the hero: morph to the mark, then hand back to the scrub
      markF = build('mark');
      latF = build('lattice');
      heroScrub = false;
      morph(markF, 0.9);
      const back = () => { if (beat === 'hero') { pairMarkLattice(); heroScrub = true; } };
      if (morphTween) morphTween.eventCallback('onComplete', back); else back();
      return;
    }
    heroScrub = false;
    if (id === 'shot' && el) { resolveShot(el as HTMLElement); return; }
    const f = build(id, el);
    if (id === 'globe' && f) {
      morph(f, 1.1);
      const arcs = arcList();
      const draw = () => { if (beat !== 'globe') return; field.setArcs(arcs, globeC, globeR); field.arcProgress = bus.rm ? 1 : 0; if (!bus.rm) gsap.to(field, { arcProgress: 1, duration: 3, ease: 'none' }); };
      if (morphTween) morphTween.eventCallback('onComplete', draw); else draw();
      return;
    }
    morph(f, prev === 'hero' ? 0.6 : 1.1); // the mark clears fast, so it's gone before the copy arrives
  };
  /** case hero: dots resolve into the screenshot, a scan line passes, the real image crossfades in */
  const resolveShot = (host: HTMLElement) => {
    const frame = host.querySelector<HTMLElement>('[data-shot-rect]');
    const f = build('shot', host);
    if (!f || !frame) { frame?.classList.add('is-resolved'); return; }
    morph(f, bus.rm ? 0 : 1.3, 'power3.out', [frame.getBoundingClientRect().left + frame.offsetWidth / 2, frame.getBoundingClientRect().top]);
    frame.classList.add('is-scanning');
    gsap.delayedCall(bus.rm ? 0 : 1.2, () => frame.classList.add('is-resolved'));
  };
  const globeC0 = () => ({ x: globeC.x, y: globeC.y - scrollY() });
  const arcList = () => {
    // arcs come from cases.ts countries only (rendered into the DOM as data-arcs)
    const raw = document.querySelector<HTMLElement>('[data-arcs]')?.dataset.arcs;
    const dests: [number, number][] = raw ? JSON.parse(raw) : [];
    return dests.map((d) => ({ from: ILIGAN, to: d }));
  };
  /** hero pair: A = mark, B = lattice; uMorph = scroll progress */
  const pairMarkLattice = () => {
    if (!markF || !latF) return;
    field.set(markF);
    field.target(latF);
    u.uMorph.value = heroP;
  };

  /* ── page wiring ────────────────────────────────────────────────────── */
  let triggers: ScrollTrigger[] = [];
  let listeners: [string, EventListener][] = [];
  const on = (t: string, f: EventListener) => { document.addEventListener(t, f); listeners.push([t, f]); };

  const setupPage = () => {
    triggers.forEach((t) => t.kill());
    triggers = [];
    listeners.forEach(([t, f]) => document.removeEventListener(t, f));
    listeners = [];
    beat = '';
    slateT = 0;
    if (labIds().length) loadLabs();
    const pageF = html.dataset.formation || 'lattice';
    // reading pages: the field fades out and stops rendering; any other page brings it back
    paused = false;
    if (pageF === 'none') { gsap.to(canvas, { opacity: 0, duration: bus.rm ? 0 : 0.6, onComplete: () => { paused = html.dataset.formation === 'none'; } }); return; }
    gsap.to(canvas, { opacity: 1, duration: 0.4, clearProps: 'opacity' });
    const hero = document.querySelector('[data-f="mark"]');
    if (hero) {
      markF = build('mark');
      latF = build('lattice');
      beat = 'hero';
      if (!field.current()) { field.set(markF!); } else { morph(markF); }
      latF && field.current() && (heroScrub = false);
      // hero scrub: mark dissolves into the lattice over the first viewport of scroll
      triggers.push(ScrollTrigger.create({
        trigger: hero, start: 'top top', end: 'bottom 20%',
        onUpdate: (s) => {
          heroP = s.progress;
          if (beat !== 'hero') return;
          if (!heroScrub && s.progress > 0.001 && markF && latF && (!morphTween || !morphTween.isActive())) { pairMarkLattice(); heroScrub = true; }
          if (heroScrub) u.uMorph.value = gsap.parseEase('power2.in')(s.progress);
        },
        onEnterBack: () => setBeat('hero'),
      }));
    } else {
      const first = document.querySelector(`[data-f="${pageF}"]`);
      beatEl = first;
      beat = pageF;
      if (pageF === 'shot' && first) {
        if (!field.current()) field.set(F.lattice(view(), n));
        shot((first as HTMLElement).dataset.shot!).then(() => resolveShot(first as HTMLElement));
      } else {
        const f = build(pageF, first);
        if (!field.current()) { if (f) field.set(f); } else morph(f);
      }
    }
    document.querySelectorAll<HTMLElement>('[data-f]').forEach((el) => {
      const id = el.dataset.f!;
      if (id === 'mark') return;
      if (id === 'pentagon' && !desktop()) return; // mobile: unpinned rows, field stays lattice
      triggers.push(ScrollTrigger.create({
        // the flood covers the screen itself, so the field holds the section above until the wipe is nearly done
        trigger: el, start: id === 'flood' ? 'top 12%' : 'top 55%', end: 'bottom 45%',
        onToggle: (s) => {
          if (!s.isActive) return;
          if (el.dataset.step !== undefined) {
            svcStep = +el.dataset.step;
            if (beat === id) { beatEl = el; morph(build(id, el), 0.6, 'power2.out'); return; }
          }
          setBeat(id, el);
        },
      }));
    });
    const foot = document.querySelector('[data-wordmark]');
    if (foot && desktop()) {
      triggers.push(ScrollTrigger.create({ trigger: foot, start: 'top 85%', end: 'bottom top', onToggle: (s) => { if (s.isActive && word) { setBeat('wordmark', foot); foot.classList.add('gl-owned'); } } }));
    }
    on('fz:shot', (async (e: CustomEvent) => {
      if (beat !== 'work') return;
      const d = e.detail as { id: string; el: HTMLElement } | null;
      if (!d) { morph(F.lattice(view(), n), 0.6, 'power2.out'); return; }
      const s = await shot(d.id);
      const r = rectOf(d.el)!;
      // the hover plate resolves fast and crisp: one grid-aligned dot per cell (no jitter), 0.45s
      morph(F.shot(`shot-${d.id}`, r, s, n, view(), 1), 0.45, 'power3.out', [r.left + r.width / 2, r.top]);
    }) as EventListener);
    // lab: a hovered/focused caption takes the lead frame (auto-advance holds until 6s after leave)
    on('fz:slate', ((e: CustomEvent) => {
      const id = e.detail as string | null;
      slateHold = id ? Infinity : performance.now() / 1000 + 6;
      if (id) slateGo(id);
    }) as EventListener);
    on('fz:lab', (async (e: CustomEvent) => {
      if (beat !== 'lab') return;
      const d = e.detail as { id: string; el: HTMLElement } | null;
      if (!d) { morph(F.lattice(view(), n), 0.6, 'power2.out'); return; }
      await loadLabs();
      const s = labs.get(d.id), r = rectOf(d.el);
      if (!s || !r || beat !== 'lab') return;
      // the product resolves as a dot sculpture at 1.5× the plate, centred on it
      const big = { left: r.left - r.width * 0.25, top: r.top - r.height * 0.25, width: r.width * 1.5, height: r.height * 1.5 };
      morph(F.sil(`lab-${d.id}`, big, s, n, view()), 0.45, 'power3.out', [r.left + r.width / 2, r.top]);
    }) as EventListener);
    on('fz:pipe', ((e: CustomEvent) => {
      if (beat !== 'pipeline8' || +e.detail === pipeLit) return;
      morph(build('pipeline8', beatEl), 0.35, 'power2.out');
    }) as EventListener);
    on('fz:person', ((e: CustomEvent) => {
      person = e.detail;
      if (beat !== 'rings') return;
      morph(build('rings'), 0.5, 'power2.out');
    }) as EventListener);
    watchdog.reset();
  };

  /* ── loop ───────────────────────────────────────────────────────────── */
  const watchdog = new Watchdog(() => {
    // fire once: stop the loop, drop Lenis, back to poster mode, keep the scroll position
    const y = window.scrollY;
    gsap.ticker.remove(loop);
    bus.lenis?.destroy();
    bus.lenis = null;
    html.classList.remove('gl-live', 'lenis', 'lenis-smooth');
    html.dataset.gl = 't0';
    bus.field = null;
    field.dispose();
    window.scrollTo(0, y);
    console.info('[field] watchdog: sustained <24fps, switched to poster mode');
  });
  const t0 = performance.now();
  let simT = 0;
  let scatter = 0;
  const tiltTo = { x: 0, y: 0 }, tilt = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => {
    if (!desktop()) return;
    tiltTo.x = ((e.clientX / innerWidth) - 0.5) * 2 * (6 * Math.PI / 180);
    tiltTo.y = ((e.clientY / innerHeight) - 0.5) * 2 * (4 * Math.PI / 180);
  }, { passive: true });
  addEventListener('pointerdown', (e) => {
    const t = e.target as HTMLElement;
    if (e.pointerType !== 'mouse' && !t.closest('a, button, input, select, textarea, label')) field.ripple(e.clientX, e.clientY, 1);
  }, { passive: true });

  function loop(_time: number, deltaMs: number) {
    if (document.hidden || paused) return;
    const dt = record ? 1 / 60 : Math.min(0.1, deltaMs / 1000);
    simT += dt;
    const t = record ? simT : (performance.now() - t0) / 1000;
    const vel = bus.lenis ? Math.abs(bus.lenis.velocity) : 0;
    scatter += (Math.min(1, vel / 40) * 0.6 - scatter) * 0.1;
    u.uScatter.value = bus.rm ? 0 : scatter;
    u.uFocusY.value = anchorEl && anchorEl.isConnected ? -anchorSy0 + (anchorEl.getBoundingClientRect().top - anchorTop0) : -scrollY();
    if (beat === 'hero') {
      tilt.x += (tiltTo.x - tilt.x) * 0.06; tilt.y += (tiltTo.y - tilt.y) * 0.06;
      const k = 1 - heroP;
      u.uTilt.value.set(tilt.x * k, tilt.y * k);
      const r = document.getElementById('mark-poster')?.getBoundingClientRect();
      if (r) u.uTiltC.value.set(r.left + r.width / 2, r.top + r.height / 2, 0);
      // wake (§1): planes separate, then breathe ±8% on a 6s sine; depth eases out with scroll
      const w = wake.depth * (1 + 0.08 * Math.sin((t * Math.PI * 2) / 6));
      u.uDepth.value = 40 * w * (1 - heroP);
    } else if (beat === 'globe') {
      u.uDepth.value = globeR;
      u.uTilt.value.set(Math.sin(t * 0.12) * 0.42, 0); // sway ±24° around 160°E so PH/AU/US stay in view
      u.uTiltC.value.set(globeC.x, globeC.y + u.uFocusY.value, 0);
    } else if (beat === 'rings') {
      u.uDepth.value = Math.min(innerWidth, innerHeight) * 0.4;
      u.uTilt.value.set((t * 9 * Math.PI) / 180, 0);
      u.uTiltC.value.set(ringsC.x, ringsC.y + u.uFocusY.value, 0);
    } else {
      u.uTilt.value.set(0, 0);
    }
    // lab frames, the pipeline and the service-page ruler/meter read as drawn lines: the curl drift eases to 1.5 there
    // (4 everywhere else, as before); at 4 the ruler's bars wobbled off their week ticks
    const lineBeat = beat === 'slate' || beat === 'pipeline8' || beat === 'runtime' || beat === 'meter';
    if (t > 2 && !bus.rm) u.uCurl.value += ((lineBeat ? 1.5 : 4) - u.uCurl.value) * 0.05;
    if (beat === 'slate' && !bus.rm && innerWidth >= 768) {
      slateT += dt;
      if (slateT > 4.2 && performance.now() / 1000 > slateHold) {
        const ids = labIds();
        slateGo(ids[(ids.indexOf(slateOn) + 1) % ids.length]);
      }
    }
    if ((beat === 'node' || beat === 'slate') && Math.floor(t / 2.4) !== lastPulse) {
      lastPulse = Math.floor(t / 2.4);
      const r = within(beatEl, beat === 'node' ? '[data-node-anchor]' : '[data-kind="research"]')?.getBoundingClientRect();
      if (r) field.ripple(r.left + (beat === 'node' ? 0 : r.width / 2), r.top + (beat === 'node' ? 0 : r.height / 2), beat === 'node' ? 0.7 : 0.35);
    }
    field.tick(dt, t);
    if (!record) watchdog.frame(deltaMs, t);
  }
  let lastPulse = -1;
  let paused = false;
  const wake = { depth: 0 };

  addEventListener('resize', () => {
    field.resize(innerWidth, innerHeight);
    const f = build(beat === 'hero' ? 'mark' : beat, beatEl);
    if (beat === 'hero') { markF = f; latF = build('lattice'); pairMarkLattice(); }
    else if (f) field.retarget(f);
  });
  document.addEventListener('visibilitychange', () => watchdog.reset());

  /* ── route lifecycle (canvas is transition:persist) ─────────────────── */
  bus.onSwap.add(() => {
    triggers.forEach((t) => t.kill()); triggers = [];
    morphTween?.kill();
    // release state while the DOM swaps
    gsap.to(u.uScatter, { value: 0.4, duration: 0.25 });
    watchdog.reset();
  });
  bus.onPage.add(() => { requestAnimationFrame(() => { setupPage(); ScrollTrigger.refresh(); }); });

  /* ── handshake: frame 1 = poster, then wake ─────────────────────────── */
  await preload();
  u.uLitGain.value = 0; u.uDust.value = 0; u.uCurl.value = 0; u.uDepth.value = 0;
  setupPage();
  field.render();
  await new Promise((r) => requestAnimationFrame(r));
  await new Promise<void>((r) => requestAnimationFrame(() => { field.render(); html.classList.add('gl-live'); r(); }));
  gsap.ticker.add(loop);
  const d0 = bus.rm ? 0 : 0.3;
  if (bus.rm) { u.uLitGain.value = 1; u.uDust.value = 1; u.uCurl.value = 0; wake.depth = 1; }
  else {
    gsap.to(u.uDust, { value: 1, duration: 0.8, delay: d0, ease: 'power1.out' });
    gsap.to(u.uLitGain, { value: 1, duration: 0.8, delay: d0, ease: 'power2.out' });
    gsap.to(u.uCurl, { value: 4, duration: 1.2, delay: d0 });
    gsap.to(wake, { depth: 1, duration: 1.2, delay: d0, ease: 'expo.out' });
  }
  if (record) startRecord(record);
  return field;
}

/* ?record: deterministic scripted scroll (home 30s path) */
function startRecord(mode: string) {
  if (mode !== 'home') return;
  const l = bus.lenis;
  const sec = (id: string) => (document.getElementById(id)?.getBoundingClientRect().top ?? 0) + window.scrollY;
  const plan: [number, () => number][] = [
    [4, () => sec('unfold')], [7, () => sec('services')], [9.5, () => sec('services') + innerHeight * 0.9], [12, () => sec('work') + 40],
    [16, () => sec('flood') - innerHeight * 0.1], [19, () => sec('process') - 60], [21, () => sec('connections') - 40], [25, () => sec('people') - 40], [27, () => sec('contact') - 40],
  ];
  plan.forEach(([t, y]) => setTimeout(() => (l ? l.scrollTo(y(), { duration: 1.6 }) : window.scrollTo({ top: y(), behavior: 'smooth' })), t * 1000));
}

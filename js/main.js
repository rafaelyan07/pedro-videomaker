/* ═══════════════════════════════════════════════════════════
   PEDRO VIDEOMAKER — experiência cinematográfica
   canvas scroll-driven · zero dependências externas
   ═══════════════════════════════════════════════════════════ */
(() => {
'use strict';

const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOUCH   = matchMedia('(hover: none), (pointer: coarse)').matches;
const CFG     = window.SITE_CONFIG || {};
const MEDIA   = window.SITE_MEDIA || { images: {} };

/* ───────────────────────── imagens: local → CDN ───────────────────────── */
function wireImages() {
  $$('img[data-media]').forEach((img) => {
    const m = MEDIA.images[img.dataset.media];
    if (!m) return;
    img.addEventListener('error', () => {
      if (img.src !== m.cdn) img.src = m.cdn;
    }, { once: true });
    img.src = m.local;
  });
}

/* ───────────────────────── links de contato ───────────────────────── */
function wireLinks() {
  const wa = `https://api.whatsapp.com/send?phone=${encodeURIComponent(CFG.whatsapp || '')}` +
             `&text=${encodeURIComponent(CFG.whatsappMsg || '')}`;
  $$('[data-wa]').forEach(a => {
    a.href = wa; a.target = '_blank'; a.rel = 'noopener';
    if (a.classList.contains('footer-nav') || a.closest('.footer-contact')) {
      a.textContent = 'WhatsApp ' + (CFG.whatsapp || '');
    }
  });
  $$('[data-ig]').forEach(a => { a.href = CFG.instagram || '#'; a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-mail]').forEach(a => { a.href = 'mailto:' + (CFG.email || ''); });
}

/* ───────────────────────── smooth scroll (lerp próprio) ───────────────────────── */
const Smooth = (() => {
  let target = window.scrollY, current = window.scrollY, running = false, enabled = false;
  const LERP = 0.11;

  function frame() {
    if (!enabled) { running = false; return; }
    current += (target - current) * LERP;
    if (Math.abs(target - current) < 0.4) current = target;
    window.scrollTo(0, current);
    if (current !== target) requestAnimationFrame(frame);
    else running = false;
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }

  function onWheel(e) {
    if (!enabled || e.ctrlKey) return;
    e.preventDefault();
    const max = document.documentElement.scrollHeight - window.innerHeight;
    target = clamp(target + e.deltaY, 0, max);
    kick();
  }

  return {
    start() {
      if (REDUCED || TOUCH) return;
      enabled = true; target = current = window.scrollY;
      window.addEventListener('wheel', onWheel, { passive: false });
    },
    stop() { enabled = false; },
    sync() { target = current = window.scrollY; },
    to(el) {
      const y = el.getBoundingClientRect().top + window.scrollY;
      if (!enabled) { window.scrollTo({ top: y, behavior: 'smooth' }); return; }
      target = clamp(y, 0, document.documentElement.scrollHeight - window.innerHeight);
      kick();
    }
  };
})();

/* ───────────────────────── canvas do filme (scrub de vídeo) ───────────────────────── */
const canvas = $('#film');
const ctx = canvas.getContext('2d', { alpha: false });
const DPR = Math.min(devicePixelRatio || 1, 1.75);

let video = null, videoDur = 0, fallbackImg = null;
let desiredT = 0, lastPaintedT = -1;

function sizeCanvas() {
  canvas.width  = Math.round(canvas.clientWidth  * DPR);
  canvas.height = Math.round(canvas.clientHeight * DPR);
}

function paint(src) {
  const iw = src.videoWidth || src.naturalWidth, ih = src.videoHeight || src.naturalHeight;
  if (!iw || !ih) return;
  const cw = canvas.width, ch = canvas.height;
  const s = Math.max(cw / iw, ch / ih);
  const dw = iw * s, dh = ih * s;
  ctx.fillStyle = '#050607';
  ctx.fillRect(0, 0, cw, ch);
  ctx.drawImage(src, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
}

// pede o tempo t; seeks são serializados no evento 'seeked'
function requestTime(t) {
  desiredT = clamp(t, 0, Math.max(0, videoDur - 0.05));
  if (!video || video.seeking) return;
  if (Math.abs(video.currentTime - desiredT) > 0.03) {
    try { video.currentTime = desiredT; } catch (_) {}
  }
}

function redraw() {
  sizeCanvas();
  if (video && video.readyState >= 2) paint(video);
  else if (fallbackImg) paint(fallbackImg);
}
addEventListener('resize', () => { redraw(); Smooth.sync(); measure(); });

/* ───────────────────────── loader / preload ───────────────────────── */
const loaderEl = $('#loader'), pctEl = $('#loadPct'), ringEl = $('.li-ring');
const RING = 326.7;

function setPct(p) {
  pctEl.textContent = Math.round(p * 100);
  ringEl.style.strokeDashoffset = String(RING * (1 - p));
}

const loadImg = (src) => new Promise((res) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = img.onerror = () => res(img);
  img.src = src;
});

async function loadFallback() {
  const m = (MEDIA.images && MEDIA.images.sala) || null;
  let img = m ? await loadImg(m.local) : null;
  if ((!img || !img.naturalWidth) && m) img = await loadImg(m.cdn);
  if (img && img.naturalWidth) fallbackImg = img;
}

// tenta carregar o vídeo (local → CDN); resolve false se nada funcionar
function loadVideo(src, timeoutMs) {
  return new Promise((res) => {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    v.crossOrigin = 'anonymous';
    let done = false;
    const ok  = () => { if (!done) { done = true; res(v); } };
    const bad = () => { if (!done) { done = true; res(null); } };
    const t = setTimeout(bad, timeoutMs);

    v.addEventListener('canplaythrough', () => { clearTimeout(t); ok(); }, { once: true });
    v.addEventListener('error', () => { clearTimeout(t); bad(); }, { once: true });
    v.addEventListener('progress', () => {
      try {
        if (v.buffered.length && v.duration) {
          setPct(clamp(v.buffered.end(v.buffered.length - 1) / v.duration) * 0.95);
        }
      } catch (_) {}
    });
    v.src = src;
    v.load();
  });
}

async function preload() {
  if (REDUCED) { await loadFallback(); setPct(1); return false; }

  const hv = MEDIA.heroVideo || {};
  video = (hv.local && await loadVideo(hv.local, 6000)) ||
          (hv.cdn   && await loadVideo(hv.cdn, 20000)) || null;

  if (!video) { await loadFallback(); setPct(1); return false; }

  videoDur = video.duration || 8;
  video.addEventListener('seeked', () => {
    paint(video);
    lastPaintedT = video.currentTime;
    if (Math.abs(video.currentTime - desiredT) > 0.03) requestTime(desiredT);
  });

  setPct(1);
  return true;
}

/* ───────────────────────── HUD ───────────────────────── */
const hudAperture = $('#hudAperture'), hudTc = $('#hudTc');

function aperture(p) {
  const t = 16 * Math.pow(1.4 / 16, clamp(p));
  return 'T/' + (t >= 8 ? Math.round(t) : t.toFixed(1).replace('.0', ''));
}
function timecode(p) {
  const dur = videoDur || 8;
  const total = Math.round(p * dur * 24);        // 24 fps
  const f = total % 24, s = Math.floor(total / 24) % 60;
  return `00:00:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}`;
}

/* ───────────────────────── scroll: hero + horizontal ───────────────────────── */
let hero, heroH = 0, heroTop = 0;
let track, hStick, regTop = 0, regRange = 0;
let hasVideo = false;

const overlays = {};
['.ho-intro', '.ho-1', '.ho-2', '.ho-3'].forEach(k => overlays[k] = $(k));
const hudEl = $('.hero-hud'), hudScroll = $('.hud-scroll');

function measure() {
  const r = hero.getBoundingClientRect();
  heroTop = r.top + window.scrollY;
  heroH = hero.offsetHeight - window.innerHeight;

  if (track) {
    regRange = Math.max(0, track.scrollWidth - window.innerWidth);
    const rr = $('.registros').getBoundingClientRect();
    regTop = rr.top + window.scrollY;
    hStick.style.height = window.innerHeight + 'px';
    $('.registros').style.height = (window.innerHeight + regRange) + 'px';
  }
}

// opacidade de um bloco de texto entre [in, out] do progresso do hero
function band(p, inA, inB, outA, outB) {
  if (p < inA || p > outB) return 0;
  if (p < inB) return (p - inA) / (inB - inA);
  if (p > outA) return 1 - (p - outA) / (outB - outA);
  return 1;
}

function applyHero(p) {
  if (hasVideo) requestTime(p * videoDur);
  hudAperture.textContent = aperture(p);
  hudTc.textContent = timecode(p);

  const set = (el, o, y) => {
    el.style.opacity = o;
    el.style.transform = `translateY(${y}px)`;
  };

  const oIntro = 1 - clamp(p / 0.13);
  set(overlays['.ho-intro'], oIntro, -60 * (1 - oIntro));

  const o1 = band(p, 0.17, 0.25, 0.31, 0.39);
  set(overlays['.ho-1'], o1, 60 * (1 - o1) * (p < 0.3 ? 1 : -1));

  const o2 = band(p, 0.41, 0.49, 0.55, 0.63);
  set(overlays['.ho-2'], o2, 60 * (1 - o2) * (p < 0.54 ? 1 : -1));

  const o3 = band(p, 0.66, 0.75, 0.82, 0.90);
  overlays['.ho-3'].style.opacity = o3;
  overlays['.ho-3'].style.transform = `scale(${0.92 + 0.14 * o3})`;

  hudEl.style.opacity = p > 0.94 ? String(1 - (p - 0.94) / 0.05) : '1';
  hudScroll.style.opacity = String(1 - clamp(p / 0.05));
}

function applyHorizontal(p) {
  track.style.transform = `translate3d(${-p * regRange}px,0,0)`;
}

/* nav + fab */
const navEl = $('.nav'), fabEl = $('.fab-wa');

function onScroll() {
  const y = window.scrollY;
  navEl.classList.toggle('is-solid', y > 70);
  fabEl.classList.toggle('is-on', y > innerHeight * 1.4);

  if (heroH > 0) applyHero(clamp((y - heroTop) / heroH));

  if (track && regRange > 0) {
    const p = clamp((y - regTop) / regRange);
    applyHorizontal(p);
  }
}

/* ───────────────────────── reveals ───────────────────────── */
function buildReveals() {
  const els = $$('[data-reveal], .tile');
  if (REDUCED || !('IntersectionObserver' in window)) {
    els.forEach(e => e.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  els.forEach(e => io.observe(e));
}

/* ───────────────────────── depoimentos ───────────────────────── */
function buildDepo() {
  const slides = $$('.depo');
  if (!slides.length) return;
  const dotsBox = $('.depo-dots');
  let idx = 0, timer = null;

  slides.forEach((_, i) => {
    const d = document.createElement('button');
    d.className = 'depo-dot' + (i === 0 ? ' is-on' : '');
    d.setAttribute('role', 'tab');
    d.setAttribute('aria-label', `Depoimento ${i + 1}`);
    d.addEventListener('click', () => { go(i); restart(); });
    dotsBox.appendChild(d);
  });
  const dots = $$('.depo-dot', dotsBox);

  function go(i) {
    idx = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === idx));
    dots.forEach((d, k) => d.classList.toggle('is-on', k === idx));
  }
  function restart() {
    clearInterval(timer);
    if (!REDUCED) timer = setInterval(() => go(idx + 1), 6500);
  }

  $('#depoPrev').addEventListener('click', () => { go(idx - 1); restart(); });
  $('#depoNext').addEventListener('click', () => { go(idx + 1); restart(); });

  const stage = $('.depo-stage');
  stage.addEventListener('mouseenter', () => clearInterval(timer));
  stage.addEventListener('mouseleave', restart);
  document.addEventListener('visibilitychange', () =>
    document.hidden ? clearInterval(timer) : restart());

  restart();
}

/* ───────────────────────── nav / menu / âncoras ───────────────────────── */
function buildChrome() {
  const btn = $('.menu-btn'), overlay = $('.menu-overlay');
  const setMenu = (open) => {
    btn.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    overlay.classList.toggle('is-open', open);
    overlay.setAttribute('aria-hidden', String(!open));
    open ? Smooth.stop() : Smooth.start();
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => setMenu(!btn.classList.contains('is-open')));

  $$('a[data-scroll]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || !id.startsWith('#')) return;
      const t = $(id);
      if (!t) return;
      e.preventDefault();
      setMenu(false);
      Smooth.to(t);
    });
  });
}

/* ───────────────────────── cursor ───────────────────────── */
function buildCursor() {
  if (TOUCH || REDUCED) return;
  const cur = $('.cursor');
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, raf = null;

  addEventListener('mousemove', (e) => {
    x = e.clientX; y = e.clientY;
    if (!raf) raf = requestAnimationFrame(loop);
  });
  function loop() {
    cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
    cur.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
    raf = (Math.abs(x - cx) > 0.3 || Math.abs(y - cy) > 0.3) ? requestAnimationFrame(loop) : null;
  }
  document.addEventListener('mouseover', (e) => {
    const view = e.target.closest('[data-cursor="view"]');
    const link = e.target.closest('a, button');
    cur.classList.toggle('is-view', !!view);
    cur.classList.toggle('is-link', !view && !!link);
  });
}

/* ───────────────────────── boot ───────────────────────── */
let started = false;

async function boot() {
  hero   = $('#hero');
  track  = $('.h-track');
  hStick = $('.h-stick');

  wireLinks();
  wireImages();
  buildCursor();
  buildChrome();
  buildDepo();

  const safety = setTimeout(() => start(false), 30000);
  const ok = await preload().catch(() => false);
  clearTimeout(safety);
  start(ok);
}

function start(withVideo) {
  if (started) return;
  started = true;
  hasVideo = withVideo;

  hero.style.setProperty('--hero-vhs', withVideo ? 700 : 260);
  sizeCanvas();
  if (withVideo) { requestTime(0); paint(video); }
  else if (fallbackImg) paint(fallbackImg);

  buildReveals();
  measure();

  document.body.classList.remove('is-loading');
  loaderEl.classList.add('is-done');

  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  Smooth.start();

  if (!REDUCED) {
    canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, easing: 'ease-out' });
    $$('.ho-intro > *').forEach((el, i) => {
      el.animate(
        [{ opacity: 0, transform: 'translateY(60px)' }, { opacity: 1, transform: 'none' }],
        { duration: 1400, delay: 350 + i * 120, easing: 'cubic-bezier(.22,.8,.28,1)', fill: 'backwards' }
      );
    });
  }

  // remede após as fontes/imagens assentarem
  setTimeout(() => { measure(); onScroll(); }, 400);
}

window.__PV_DEBUG__ = {
  duration: () => videoDur,
  currentTime: () => (video ? video.currentTime : -1),
  mode: () => (hasVideo ? 'video' : 'static')
};

document.readyState === 'loading'
  ? document.addEventListener('DOMContentLoaded', boot)
  : boot();
})();

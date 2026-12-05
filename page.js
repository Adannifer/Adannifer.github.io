'use strict';

gsap.registerPlugin(ScrollTrigger);

// Landing directly on a project page counts as having "seen" the homepage
// intro — this stops the coin-toss animation from replaying (and blocking
// clicks for several seconds) when a nav link sends the visitor back to index.html.
try { sessionStorage.setItem('introPlayed', '1'); } catch (e) {}

// Send "back" and nav links to whichever homepage the visitor came from (index, uiux or adobe).
(function () {
  let home = null;
  try { home = sessionStorage.getItem('jqHome'); } catch (e) {}
  if (!home || home === 'index.html') return;
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('a[href^="index.html"], a[href^="uiux.html"]').forEach(function (a) {
      a.setAttribute('href', a.getAttribute('href').replace(/^(index|uiux)\.html/, home));
    });
  });
})();

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

/* ── Custom cursor ── */
function initCursor() {
  const cur = document.createElement('div');
  cur.id = 'cursor';
  document.body.appendChild(cur);
  let mx = -100, my = -100, cx = -100, cy = -100;
  window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  $$('a, button, .gallery-item, .proj-next-link').forEach(el => {
    el.addEventListener('mouseenter', () => cur.classList.add('hovered'));
    el.addEventListener('mouseleave', () => cur.classList.remove('hovered'));
  });
  (function loop() {
    cx += (mx - cx) * 0.14; cy += (my - cy) * 0.14;
    cur.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
    requestAnimationFrame(loop);
  })();
}

/* ── Star canvas ── */
function initStarCanvas() {
  const canvas = $('#star-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;
  const COUNT = 70;
  const palette = ['#ff1aa8', '#d7ff45', '#8cc8ff', '#f7f1ea'];
  function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize);
  const stars = Array.from({ length: COUNT }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    size: 0.5 + Math.random() * 1.8,
    color: palette[Math.floor(Math.random() * palette.length)],
    speed: 0.015 + Math.random() * 0.04,
    phase: Math.random() * Math.PI * 2,
    baseOp: 0.05 + Math.random() * 0.18,
  }));
  let t = 0;
  (function draw() {
    ctx.clearRect(0, 0, W, H); t += 0.006;
    stars.forEach(s => {
      const op = Math.max(0, s.baseOp + 0.1 * Math.sin(t * 1.2 + s.phase));
      ctx.save(); ctx.globalAlpha = op; ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      s.y -= s.speed;
      if (s.y < -10) { s.y = H + 10; s.x = Math.random() * W; }
    });
    requestAnimationFrame(draw);
  })();
}

/* ── Acid spark trail ── */
function initCursorBlobs() {
  const trail = $('#blob-trail');
  if (!trail) return;
  const colors = ['#ff1aa8', '#d7ff45', '#8cc8ff', '#ff1aa8'];
  let idx = 0, lastT = 0, lastX = -999, lastY = -999;
  window.addEventListener('mousemove', e => {
    const now = Date.now();
    const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
    if (now - lastT < 28 || dist < 8) return;
    lastT = now; lastX = e.clientX; lastY = e.clientY;
    const count = dist > 30 ? 3 : 1;
    for (let i = 0; i < count; i++) {
      const color = colors[idx % colors.length]; idx++;
      const isStar = idx % 7 === 0;
      const size = isStar ? gsap.utils.random(10, 16) : gsap.utils.random(3, 7);
      const spark = document.createElement('div');
      spark.className = 'acid-spark';
      spark.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX}px;top:${e.clientY}px;background:${color};border-radius:${isStar ? '2px' : '50%'};`;
      trail.appendChild(spark);
      gsap.fromTo(spark,
        { opacity: isStar ? 0.85 : 0.65, scale: 1 },
        { x: gsap.utils.random(-22, 22), y: gsap.utils.random(-28, -6),
          scale: 0, opacity: 0,
          duration: gsap.utils.random(0.35, 0.7), ease: 'power2.out',
          onComplete: () => spark.remove() }
      );
    }
  });
}

/* ── Nav scroll ── */
function initNav() {
  const nav = $('#nav');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 80);
  }, { passive: true });
}

/* ── Hero text entrance ── */
function initHeroEntrance() {
  const title = $('.proj-title');
  const meta  = $('.proj-meta-row');
  const num   = $('.proj-num');
  if (!title) return;
  gsap.from([num, title, meta], {
    y: 35, opacity: 0,
    stagger: 0.12, duration: 0.9,
    ease: 'power3.out', delay: 0.2,
  });
}

/* ── Info-card flip entrance (GSAP stagger pop-in) ── */
function initInfoCards() {
  $$('.info-grid').forEach(grid => {
    const cards = grid.querySelectorAll('.info-card');
    gsap.from(cards, {
      opacity: 0,
      scale: 0.78,
      y: 28,
      duration: 0.6,
      ease: 'back.out(1.8)',
      stagger: { each: 0.07, from: 'start' },
      scrollTrigger: { trigger: grid, start: 'top 84%', once: true },
    });
  });

  /* Photo hover — handled by CSS; add cursor pointer */
  $$('.photo-item').forEach(item => { item.style.cursor = 'default'; });
}

/* ── Gallery items scroll reveal ── */
function initScrollReveals() {
  $$('.gallery-item').forEach((el, i) => {
    gsap.from(el, {
      opacity: 0, y: 24,
      duration: 0.7, delay: (i % 3) * 0.08,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  $$('.proj-stat-item').forEach((el, i) => {
    gsap.from(el, {
      opacity: 0, y: 20,
      duration: 0.6, delay: i * 0.1,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    });
  });

  $$('.proj-overview, .gallery-section').forEach(el => {
    gsap.from(el.querySelectorAll('h2, p'), {
      opacity: 0, y: 20,
      stagger: 0.1, duration: 0.75,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 80%', once: true },
    });
  });
}

/* ── 3D tilt on info-cards & flow-steps ── */
function initCardTilt() {
  const cards = $$('.info-card, .closing-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const cx = (e.clientX - r.left) / r.width  - 0.5;  // -0.5 → 0.5
      const cy = (e.clientY - r.top)  / r.height - 0.5;
      gsap.to(card, {
        rotateX: cy * -8,
        rotateY: cx *  10,
        scale: 1.025,
        duration: 0.22, ease: 'power2.out',
        overwrite: 'auto',
      });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, {
        rotateX: 0, rotateY: 0, scale: 1,
        duration: 0.5, ease: 'back.out(1.4)',
        overwrite: 'auto',
      });
    });
  });
}

/* ── Scroll-reveal for case study sections ── */
function initSectionReveals() {
  $$('.proj-section').forEach(section => {
    const title = section.querySelector('.proj-section-title');
    const body  = section.querySelector('.proj-section-body');
    if (title) gsap.from(title, {
      opacity: 0, x: -30,
      duration: 0.7, ease: 'power3.out',
      scrollTrigger: { trigger: section, start: 'top 82%', once: true },
    });
    if (body) gsap.from(body.children, {
      opacity: 0, y: 28,
      stagger: 0.07, duration: 0.65,
      ease: 'power3.out',
      scrollTrigger: { trigger: section, start: 'top 78%', once: true },
    });
  });
}

function initReels() {
  const btns = $$('.reel-sound-btn');
  if (!btns.length) return;
  const ICON_MUTED = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3z" fill="currentColor" stroke="none"/><line x1="16" y1="9" x2="22" y2="15"/><line x1="22" y1="9" x2="16" y2="15"/></svg>';
  const ICON_ON = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3z" fill="currentColor" stroke="none"/><path d="M16 8.5a4.5 4.5 0 0 1 0 7"/><path d="M18.5 6a8 8 0 0 1 0 12"/></svg>';
  const resetAll = () => {
    $$('.reel-video').forEach(v => { v.muted = true; });
    $$('.reel-sound-btn').forEach(b => {
      b.setAttribute('aria-pressed', 'false');
      const icon = b.querySelector('.reel-sound-icon');
      const label = b.querySelector('.reel-sound-label');
      if (icon) icon.innerHTML = ICON_MUTED;
      if (label) label.textContent = 'Sound off';
    });
  };
  btns.forEach(btn => {
    const card = btn.closest('.reel-card');
    const video = card ? card.querySelector('.reel-video') : null;
    if (!video) return;
    btn.addEventListener('click', () => {
      const turningOn = video.muted;
      // mute every other reel first, so only one plays with sound at a time
      resetAll();
      if (turningOn) {
        video.muted = false;
        video.play().catch(() => {});
        btn.setAttribute('aria-pressed', 'true');
        const icon = btn.querySelector('.reel-sound-icon');
        const label = btn.querySelector('.reel-sound-label');
        if (icon) icon.innerHTML = ICON_ON;
        if (label) label.textContent = 'Sound on';
      }
    });
  });
}

function init() {
  initCursor();
  initStarCanvas();
  initCursorBlobs();
  initNav();
  initHeroEntrance();
  initInfoCards();
  initScrollReveals();
  initCardTilt();
  initSectionReveals();
  initReels();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

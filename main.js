/* ═══════════════════════════════════════════════
   GIULIA — Ljubavna priča u pet činova
   GSAP + ScrollTrigger + Lenis
   ═══════════════════════════════════════════════ */
(() => {
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const isTouch = matchMedia('(hover: none)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─────────── Smooth scroll ─────────── */
  const lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
  lenis.stop();
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href'));
    if (t) { e.preventDefault(); lenis.scrollTo(t, { duration: 2.2 }); }
  }));

  /* ─────────── Split text ─────────── */
  $$('.js-split').forEach(el => {
    const html = el.innerHTML;
    const tmp = document.createElement('div'); tmp.innerHTML = html;
    const wrapChars = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(w => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
            const word = document.createElement('span'); word.className = 'word'; word.style.whiteSpace = 'nowrap';
            [...w].forEach(c => { const s = document.createElement('span'); s.className = 'char'; s.textContent = c; word.appendChild(s); });
            frag.appendChild(word);
          });
          n.replaceWith(frag);
        } else wrapChars(n);
      });
    };
    wrapChars(tmp); el.innerHTML = tmp.innerHTML;
  });
  $$('.js-words').forEach(el => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="word">${w}</span>`).join(' ');
  });

  /* ─────────── Preloader + zavesa ─────────── */
  const seqEls = $$('.seq');
  const sequences = seqEls.map(makeSequence);
  const heroVideo = $('.js-hero-video');

  const preloadList = [...$$('img')].filter(i => !i.complete).map(i => new Promise(r => { i.onload = i.onerror = r; }));
  const firstFrames = sequences.map(s => s.ready);
  const all = [...preloadList, ...firstFrames];
  const counter = { v: 0 };
  let done = 0;
  const countEl = $('.js-count');
  const bump = () => { done++; gsap.to(counter, { v: Math.round((done / Math.max(all.length, 1)) * 100), duration: .4, onUpdate: () => countEl.textContent = Math.round(counter.v) }); };
  all.forEach(p => p.then(bump));
  const minTime = new Promise(r => setTimeout(r, 1400));
  const maxTime = new Promise(r => setTimeout(r, 6000));
  Promise.race([Promise.all([Promise.all(all), minTime]), maxTime]).then(openCurtain);

  function openCurtain() {
    gsap.to(counter, { v: 100, duration: .3, onUpdate: () => countEl.textContent = Math.round(counter.v) });
    const tl = gsap.timeline({ delay: .35, onComplete: () => { document.body.classList.remove('is-loading'); lenis.start(); ScrollTrigger.refresh(); } });
    tl.to('.curtain__center', { opacity: 0, y: -30, duration: .6, ease: 'power2.in' })
      .to('.curtain__panel--l', { xPercent: -100, skewY: 2, duration: 1.8, ease: 'expo.inOut' }, '<.2')
      .to('.curtain__panel--r', { xPercent: 100, skewY: -2, duration: 1.8, ease: 'expo.inOut' }, '<')
      .set('.curtain', { display: 'none' })
      .from('.prolog__video', { scale: 1.45, duration: 2.6, ease: 'expo.out' }, '-=1.4')
      .from('.prolog__title .char', { yPercent: 110, rotate: 6, duration: 1.3, stagger: .022, ease: 'expo.out' }, '-=2.2')
      .from('.prolog .js-fade', { opacity: 0, y: 20, duration: 1, stagger: .15 }, '-=1')
      .from('.nav', { y: -40, opacity: 0, duration: 1, ease: 'expo.out' }, '<');
    if (heroVideo) heroVideo.play().catch(() => {});
  }

  /* ─────────── Akt indikator ─────────── */
  const actLabel = $('.js-act-label');
  const ring = $('.js-ring');
  $$('[data-act]').forEach(sec => {
    ScrollTrigger.create({
      trigger: sec, start: 'top 55%', end: 'bottom 55%',
      onToggle: s => { if (s.isActive && actLabel.textContent !== sec.dataset.act) swapAct(sec.dataset.act); }
    });
  });
  function swapAct(txt) {
    gsap.timeline()
      .to(actLabel, { yPercent: -60, opacity: 0, duration: .25, ease: 'power2.in' })
      .add(() => actLabel.textContent = txt)
      .fromTo(actLabel, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .45, ease: 'expo.out' });
  }
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => ring.style.strokeDashoffset = 106.8 * (1 - s.progress) });

  /* ─────────── PROLOG parallax ─────────── */
  gsap.to('.prolog__content', { yPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.prolog', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.prolog__media', { yPercent: 25, ease: 'none', scrollTrigger: { trigger: '.prolog', start: 'top top', end: 'bottom top', scrub: true } });

  /* ─────────── ČIN I — Verona ─────────── */
  const vtl = gsap.timeline({ scrollTrigger: { trigger: '.verona', start: 'top top', end: 'bottom bottom', scrub: .6 } });
  vtl.to('.verona__bg', { clipPath: 'circle(75% at 50% 50%)', ease: 'power2.inOut', duration: 1.2 })
     .to('.verona__bg img', { scale: 1, ease: 'none', duration: 3 }, 0)
     .to('.verona__mask', { opacity: 1, duration: .6 }, .7)
     .from('.verona__inner .act-num, .verona__title', { opacity: 0, y: 60, stagger: .1, duration: .6 }, .8)
     .to('.verona__story .word', { opacity: 1, stagger: .045, duration: .2, ease: 'none' }, 1.3)
     .to('.verona__sign', { opacity: 1, duration: .4 }, '>-.1')
     .from('.verona__sign em', { letterSpacing: '.3em', duration: .5 }, '<');

  /* ─────────── ČIN II — sekvenca kadrova ─────────── */
  function makeSequence(section) {
    const canvas = $('canvas', section);
    const ctx = canvas.getContext('2d');
    const base = section.dataset.frames;
    const count = +section.dataset.count;
    const frames = new Array(count);
    const state = { f: 0 };
    let fallback = null;
    let resolveReady; const ready = new Promise(r => resolveReady = r);

    const src = i => `${base}/${String(i + 1).padStart(4, '0')}.jpg`;
    // first frame first, then the rest
    const load = i => new Promise(res => {
      const im = new Image(); im.decoding = 'async';
      im.onload = () => { frames[i] = im; res(true); };
      im.onerror = () => res(false);
      im.src = src(i);
    });
    load(0).then(ok => {
      if (!ok) { // frames not available yet → still image fallback
        fallback = new Image(); fallback.onload = () => { draw(); resolveReady(); }; fallback.onerror = resolveReady;
        fallback.src = section.dataset.fallback || 'img/image-10.jpg';
        return;
      }
      draw(); resolveReady();
      // progressive load: every 4th frame, then fill the gaps
      const order = [];
      for (let i = 4; i < count; i += 4) order.push(i);
      for (let i = 1; i < count; i++) if (i % 4) order.push(i);
      (async () => { for (let k = 0; k < order.length; k += 6) await Promise.all(order.slice(k, k + 6).map(load)); })();
    });

    function nearest(i) {
      if (frames[i]) return frames[i];
      for (let d = 1; d < count; d++) { if (frames[i - d]) return frames[i - d]; if (frames[i + d]) return frames[i + d]; }
      return null;
    }
    function draw() {
      const im = fallback || nearest(Math.round(state.f));
      if (!im) return;
      const cw = canvas.width, ch = canvas.height;
      const iw = im.naturalWidth, ih = im.naturalHeight;
      const r = Math.max(cw / iw, ch / ih) * (fallback ? 1 + state.f / count * .25 : 1);
      const w = iw * r, h = ih * r;
      ctx.fillStyle = '#0E0604'; ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
    }
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; draw();
    }
    addEventListener('resize', resize); resize();

    // scroll timeline: frames + labels share the same progress
    const tl = gsap.timeline({ scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: .5 } });
    tl.to(state, { f: count - 1, ease: 'none', duration: 10, onUpdate: draw }, 0)
      .to($('.js-seq-bar', section), { scaleY: 1, ease: 'none', duration: 10 }, 0)
      .to($('.seq__intro', section), { opacity: 0, y: -60, duration: 1.4 }, 1.2);
    $$('.layer', section).forEach((l, i) => {
      const fromX = l.classList.contains('layer--1') || l.classList.contains('layer--3') ? 60 : -60;
      tl.fromTo(l, { opacity: 0, x: fromX }, { opacity: 1, x: 0, duration: 1.1, ease: 'power3.out' }, 3 + i * 1.15);
    });
    tl.to($$('.layer', section), { opacity: 0, duration: .8, stagger: .08 }, 8.2)
      .to($('.seq__outro', section), { opacity: 1, duration: .8 }, 8.7)
      .from($('.seq__outro-t', section), { y: 40, duration: .8 }, 8.7);
    return { ready };
  }

  /* ─────────── Citat marquee ─────────── */
  $$('.js-marquee-x').forEach(el => {
    const dir = +el.dataset.dir || -1;
    gsap.fromTo(el, { xPercent: dir < 0 ? 0 : -35 }, {
      xPercent: dir < 0 ? -35 : 0, ease: 'none',
      scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* ─────────── ČIN III — horizontalni meni ─────────── */
  const track = $('.js-track');
  const menuTl = gsap.timeline({ scrollTrigger: { trigger: '.menu', start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true } });
  menuTl.to(track, { x: () => -(track.scrollWidth - innerWidth), ease: 'none' });
  gsap.from('.menu__head > *', { y: 50, opacity: 0, stagger: .1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.menu', start: 'top 70%' } });
  $$('.dish figure img').forEach(img => {
    gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: img, containerAnimation: menuTl, start: 'left right', end: 'right left', scrub: true } });
  });
  $$('.dish').forEach(d => {
    gsap.from(d, { rotate: 4, y: 80, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: d, containerAnimation: menuTl, start: 'left 95%' } });
  });

  /* ─────────── ČIN IV — vino ─────────── */
  const wineVideo = $('.js-wine-video');
  const wtl = gsap.timeline({ scrollTrigger: { trigger: '.wine', start: 'top top', end: 'bottom bottom', scrub: .6,
    onToggle: s => wineVideo && (s.isActive ? wineVideo.play().catch(() => {}) : wineVideo.pause()) } });
  const isMobile = innerWidth < 820;
  wtl.fromTo('.wine__media', { clipPath: isMobile ? 'inset(10% 10% 52% 10% round 200px 200px 8px 8px)' : 'inset(18% 58% 18% 8% round 300px 300px 8px 8px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', ease: 'power2.inOut', duration: 1 })
     .to('.wine__media', { '--shade': 1, duration: .5 }, .5)
     .from('.wine__copy > *', { y: 60, opacity: 0, stagger: .08, duration: .5 }, .55)
     .from('.wine__list li', { x: 40, opacity: 0, stagger: .06, duration: .3 }, .8)
     .to({}, { duration: .4 });

  /* ─────────── ČIN V — prostor ─────────── */
  gsap.from('.space__title .char', { yPercent: 110, duration: 1.2, stagger: .015, ease: 'expo.out', scrollTrigger: { trigger: '.space__title', start: 'top 80%' } });
  $$('.js-reveal').forEach(f => {
    gsap.to(f, { clipPath: 'inset(0% 0 0 0)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: f, start: 'top 85%' } });
    gsap.to($('img', f), { scale: 1, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.from('.big-italic', { y: 60, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.big-italic', start: 'top 85%' } });

  /* ─────────── Finale ─────────── */
  gsap.from('.finale__cta', { scale: .4, rotate: -25, opacity: 0, duration: 1.6, ease: 'elastic.out(1,.6)', scrollTrigger: { trigger: '.finale__cta', start: 'top 85%' } });
  gsap.from('.finale__info > div', { y: 40, opacity: 0, stagger: .12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.finale__info', start: 'top 90%' } });

  /* ─────────── Kursor + magnetni elementi ─────────── */
  if (!isTouch && !reduce) {
    const cur = $('.cursor'), lbl = $('.js-cursor-label');
    const xTo = gsap.quickTo(cur, 'x', { duration: .35, ease: 'power3' });
    const yTo = gsap.quickTo(cur, 'y', { duration: .35, ease: 'power3' });
    addEventListener('mousemove', e => { xTo(e.clientX); yTo(e.clientY); });
    $$('[data-cursor]').forEach(el => {
      el.addEventListener('mouseenter', () => { lbl.textContent = el.dataset.cursor; cur.classList.add('is-big'); });
      el.addEventListener('mouseleave', () => cur.classList.remove('is-big'));
    });
    $$('[data-magnetic]').forEach(el => {
      const mx = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1,.4)' });
      const my = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1,.4)' });
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * .35); my((e.clientY - r.top - r.height / 2) * .35);
      });
      el.addEventListener('mouseleave', () => { mx(0); my(0); });
    });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();

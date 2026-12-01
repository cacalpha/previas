/* Peter Estética Automotiva — "0 KM"
   Um único valor (km) comanda o hodômetro da intro, o do topo e o do hero.
   Sem bibliotecas. Só transform/opacity. */
(() => {
  'use strict';
  const doc = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const WA = '5548998446077';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const outCubic = x => 1 - Math.pow(1 - x, 3);
  const outQuart = x => 1 - Math.pow(1 - x, 4);
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  const START_KM = 187426; // valor decorativo do hodômetro (não é dado real de nenhum veículo)

  /* ---- Tambor: n dígitos, rolagem mecânica (o dígito de cima só anda quando os de baixo viram) ---- */
  function makeOdo(el, n) {
    if (!el) return { set() {} };
    el.textContent = '';
    const cols = [];
    for (let i = n - 1; i >= 0; i--) {
      const dg = document.createElement('span'); dg.className = 'dg';
      const col = document.createElement('span'); col.className = 'col';
      for (let k = 0; k < 11; k++) { const c = document.createElement('i'); c.textContent = k % 10; col.appendChild(c); }
      dg.appendChild(col); el.appendChild(dg); cols[i] = col;
      if (n > 3 && i > 0 && i % 3 === 0) { const s = document.createElement('span'); s.className = 'sep'; s.textContent = '.'; el.appendChild(s); }
    }
    const last = new Array(n).fill('');
    return {
      set(v) {
        v = Math.max(0, v);
        for (let i = 0; i < n; i++) {
          const p10 = Math.pow(10, i);
          let pos;
          if (i === 0) pos = v % 10;
          else {
            const carry = clamp((v % p10) - (p10 - 1), 0, 1);
            pos = (Math.floor(v / p10) + carry) % 10;
          }
          const s = 'translate3d(0,' + (-pos).toFixed(3) + 'em,0)';
          if (s !== last[i]) { cols[i].style.transform = s; last[i] = s; }
        }
      }
    };
  }

  function tween(from, to, ms, ease, fn, done) {
    let t0 = null;
    (function f(t) {
      if (t0 === null) t0 = t;
      const x = clamp((t - t0) / ms, 0, 1);
      fn(from + (to - from) * ease(x));
      if (x < 1) requestAnimationFrame(f); else if (done) done();
    })(performance.now());
  }

  /* ---- WhatsApp: todo [data-wa] vira link direto com a mensagem pronta ---- */
  const waUrl = text => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
  $$('[data-wa]').forEach(a => {
    a.href = waUrl(a.dataset.wa);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  const quote = $('#quote');
  if (quote) quote.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(quote);
    const model = (f.get('model') || '').toString().trim();
    const msg = 'Olá, Peter! Vim pelo site e gostaria de um orçamento de ' + f.get('svc') +
      ' para meu ' + f.get('veh') + (model ? ' (' + model + ')' : '') + '.';
    const w = window.open(waUrl(msg), '_blank', 'noopener');
    if (!w) location.href = waUrl(msg);
  });

  /* ---- Hodômetro do topo: valor único derivado da rolagem ---- */
  const hud = makeOdo($('#hud'), 6);
  const topbar = $('#topbar');
  let hudTarget = START_KM, hudCur = START_KM, hudRaf = 0;
  function hudFrame() {
    hudCur += (hudTarget - hudCur) * 0.16;
    if (Math.abs(hudTarget - hudCur) < 0.6) hudCur = hudTarget;
    hud.set(hudCur);
    hudRaf = hudCur !== hudTarget ? requestAnimationFrame(hudFrame) : 0;
  }
  const contact = $('#orcamento');
  function onScroll() {
    /* zera exatamente quando o título "Zerou." entra na tela */
    const end = contact.getBoundingClientRect().top + scrollY - innerHeight * 0.42;
    const p = end > 0 ? clamp(scrollY / end, 0, 1) : 1;
    hudTarget = Math.round(START_KM * (1 - p));
    const z = p >= 1;
    if (z && !doc.classList.contains('zeroed') && navigator.vibrate) { try { navigator.vibrate(14); } catch (e) {} }
    doc.classList.toggle('zeroed', z);
    topbar.classList.toggle('is-solid', scrollY > 24);
    if (!hudRaf) hudRaf = requestAnimationFrame(hudFrame);
  }
  hud.set(START_KM);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });

  /* ---- Reveals (uma vez) ---- */
  function startReveals() {
    const els = $$('[data-reveal]');
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      io.unobserve(en.target);
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(e => io.observe(e));
  }

  /* ---- Zero do hero: rola de 30 até 0 ---- */
  const heroZero = makeOdo($('#heroZero'), 1);
  heroZero.set(0);
  function rollHeroZero() { tween(30, 0, 1400, outQuart, v => heroZero.set(v)); }

  /* ---- Nota 5,0 ---- */
  const score = makeOdo($('#scoreOdo'), 1);
  score.set(0);
  const scoreBox = $('.score');
  if (scoreBox && 'IntersectionObserver' in window) {
    const so = new IntersectionObserver(es => {
      if (es[0].isIntersecting) { so.disconnect(); tween(0, 5, 1400, outCubic, v => score.set(v)); }
    }, { threshold: 0.4 });
    so.observe(scoreBox);
  } else score.set(5);

  /* ---- Contador do carrossel ---- */
  const track = $('#track');
  const slideNo = makeOdo($('#slideNo'), 1);
  slideNo.set(1);
  if (track) {
    let shown = 1, tick = 0;
    const slides = $$('.slide', track);
    track.addEventListener('scroll', () => {
      if (tick) return;
      tick = requestAnimationFrame(() => {
        tick = 0;
        const first = slides[0].getBoundingClientRect().left;
        const step = slides.length > 1 ? slides[1].getBoundingClientRect().left - first : 1;
        const trackLeft = track.getBoundingClientRect().left;
        const idx = clamp(Math.round((trackLeft + parseFloat(getComputedStyle(track).paddingLeft) - first) / step), 0, slides.length - 1) + 1;
        if (idx !== shown) { const from = shown; shown = idx; tween(from, idx, 420, outCubic, v => slideNo.set(v)); }
      });
    }, { passive: true });
  }

  /* ---- Barra fixa do celular ---- */
  const dock = $('#dock');
  if (dock && 'IntersectionObserver' in window) {
    let heroGone = false, formSeen = false;
    const upd = () => dock.classList.toggle('is-on', heroGone && !formSeen);
    new IntersectionObserver(es => { heroGone = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; upd(); }, { threshold: 0 })
      .observe($('#heroCta'));
    new IntersectionObserver(es => { formSeen = es[0].isIntersecting; upd(); }, { threshold: 0.15 })
      .observe($('#orcamento'));
  }

  /* ---- Intro: o hodômetro zera, a placa chega, a cortina sobe ---- */
  function afterIntro() {
    doc.classList.remove('intro-on');
    try { sessionStorage.setItem('peter-intro', '1'); } catch (e) {}
    onScroll();
    startReveals();
    setTimeout(rollHeroZero, 350);
  }

  const intro = $('#intro');
  if (doc.classList.contains('intro-on') && intro) {
    const odo = makeOdo($('#introOdo'), 6);
    odo.set(START_KM);
    const url = new URLSearchParams(location.search);
    const slow = Math.max(1, parseFloat(url.get('slow')) || 1); // ?slow=3 desacelera para depurar
    const ROLL_A = 180 * slow, ROLL_B = 1250 * slow, PLATE = 1380 * slow, OUT = 2150 * slow, GONE = 2900 * slow;
    let done = false, t0 = 0, raf = 0;
    const timers = [];
    const finish = fast => {
      if (done) return; done = true;
      cancelAnimationFrame(raf); timers.forEach(clearTimeout);
      intro.classList.add('is-out');
      setTimeout(() => { intro.remove(); }, fast ? 800 : 800);
      setTimeout(afterIntro, fast ? 250 : 380);
    };
    const step = t => {
      if (done) return;
      if (!t0) t0 = t;
      const e = t - t0;
      const x = clamp((e - ROLL_A) / (ROLL_B - ROLL_A), 0, 1);
      odo.set(START_KM * (1 - outQuart(x)));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    timers.push(setTimeout(() => { intro.classList.add('is-zero'); odo.set(0); }, ROLL_B));
    timers.push(setTimeout(() => intro.classList.add('show-plate'), PLATE));
    timers.push(setTimeout(() => finish(false), OUT));
    intro.addEventListener('click', () => finish(true));
    addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Enter') finish(true); }, { once: true });
    /* trava de segurança: nunca prende o visitante */
    timers.push(setTimeout(() => finish(true), GONE + 2000));
  } else {
    afterIntro();
  }
})();

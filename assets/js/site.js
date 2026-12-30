/* Lectio site: reveals, ambience and the small interactive demos. No dependencies. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const RELEASES = 'https://github.com/Raidor2050/lectio-releases/releases/latest';
  const API = 'https://api.github.com/repos/Raidor2050/lectio-releases/releases/latest';

  /* ---------- split headline into words ---------- */
  $$('[data-split]').forEach(el => {
    const words = el.innerHTML.replace(/&nbsp;/g, '\u00a0').split(/ (?![^<]*>)/);
    el.innerHTML = words.map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');
    el.setAttribute('aria-label', el.textContent);
  });

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: .12 });
  $$('.reveal, [data-split], .card').forEach(el => io.observe(el));

  /* pause decorative loops when off screen */
  const pauser = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('paused', !e.isIntersecting)));
  $$('.card, .aurora').forEach(el => pauser.observe(el));

  /* ---------- nav, progress ---------- */
  const nav = $('#nav'), bar = $('.progress i');
  let lastY = scrollY, ticking = false;
  function onScroll() {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('scrolled', y > 20);
    nav.classList.toggle('hide', y > 400 && y > lastY + 4);
    if (y < lastY - 4 || y < 400) nav.classList.remove('hide');
    lastY = y;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- lamp that follows the pointer ---------- */
  if (finePointer && !reduce) {
    const lamp = $('.lamp');
    let lx = innerWidth / 2, ly = innerHeight / 3, tx = lx, ty = ly, raf = 0;
    const loop = () => {
      lx += (tx - lx) * .12; ly += (ty - ly) * .12;
      lamp.style.transform = `translate3d(${lx}px,${ly}px,0)`;
      raf = Math.abs(tx - lx) + Math.abs(ty - ly) > .5 ? requestAnimationFrame(loop) : 0;
    };
    addEventListener('pointermove', e => {
      document.body.classList.add('pointer');
      tx = e.clientX; ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
  }

  /* ---------- dust motes in the lamplight ---------- */
  (() => {
    const cv = $('.dust');
    if (reduce || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    let w, h, dpr, motes = [], run = true, raf;
    const N = Math.min(46, Math.round(innerWidth / 30));
    function size() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size(); addEventListener('resize', size);
    for (let i = 0; i < N; i++) motes.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.4 + .4, vx: (Math.random() - .5) * .12, vy: -Math.random() * .18 - .04, a: Math.random() * .5 + .15, t: Math.random() * 6 });
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.t += .01; m.x += m.vx + Math.sin(m.t) * .08; m.y += m.vy;
        if (m.y < -10) { m.y = h + 10; m.x = Math.random() * w; }
        if (m.x < -10) m.x = w + 10; if (m.x > w + 10) m.x = -10;
        ctx.globalAlpha = m.a * (.6 + .4 * Math.sin(m.t * 2));
        ctx.fillStyle = '#ffd9a8';
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 6.283); ctx.fill();
      }
      if (run) raf = requestAnimationFrame(draw);
    }
    document.addEventListener('visibilitychange', () => { run = !document.hidden; if (run) raf = requestAnimationFrame(draw); else cancelAnimationFrame(raf); });
    raf = requestAnimationFrame(draw);
  })();

  /* ---------- magnetic buttons ---------- */
  if (finePointer && !reduce) $$('.magnetic').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px');
      b.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * .25).toFixed(1) + 'px');
    });
    b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
  });

  /* card glow follows pointer */
  if (finePointer) $$('.card').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--px', (e.clientX - r.left) + 'px'); c.style.setProperty('--py', (e.clientY - r.top) + 'px');
  }));

  /* ---------- count-up numbers ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.count;
    if (reduce || !to) { el.textContent = to; return; }
    const t0 = performance.now();
    const step = now => { const u = Math.min(1, (now - t0) / 1100); el.textContent = Math.round(to * (1 - Math.pow(1 - u, 3))); if (u < 1) requestAnimationFrame(step); };
    el.textContent = 0; requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- covers ---------- */
  const BOOKS = [
    ['Moby-Dick', 205, 'orn'], ['Pride and Prejudice', 330, 'orn sq'], ['Frankenstein', 150, 'orn ln'], ['The Odyssey', 28, 'orn'],
    ['Jane Eyre', 6, 'orn sq'], ['Walden', 84, 'orn ln'], ['Meditations', 258, 'orn'], ['Little Women', 345, 'orn sq'],
    ['The Time Machine', 190, 'orn ln'], ['Treasure Island', 38, 'orn'], ['Dracula', 352, 'orn sq'], ['The Art of War', 14, 'orn ln'],
    ['Middlemarch', 120, 'orn'], ['Wuthering Heights', 230, 'orn sq'], ['Great Expectations', 48, 'orn ln'], ['Emma', 300, 'orn']
  ];
  const cover = (t, h, o, extra = '') => `<div class="cover ${extra}" style="--h:${h}"><i class="${o}"></i><span>${t}</span></div>`;
  const shelf = $('[data-shelf]');
  if (shelf) {
    const pick = [0, 1, 6, 9, 2, 13];
    const prog = [72, 100, 18, 0, 45, 0];
    shelf.innerHTML = pick.map((b, i) => `<div class="book" style="--i:${i}">${cover(BOOKS[b][0], BOOKS[b][1], BOOKS[b][2], 'tilt')}${prog[i] ? `<span class="ring" style="--p:${prog[i]}"></span>` : ''}</div>`).join('');
  }
  $$('[data-bar]').forEach(b => b.style.setProperty('--v', b.dataset.bar));
  ['a', 'b'].forEach((k, j) => {
    const tr = $(`[data-marquee="${k}"]`); if (!tr) return;
    const list = BOOKS.filter((_, i) => i % 2 === j);
    const html = list.map(b => cover(...b)).join('');
    tr.innerHTML = html + html;
  });

  /* 3D tilt toward the pointer */
  if (finePointer && !reduce) $$('[data-tilt-scope]').forEach(scope => {
    scope.addEventListener('pointermove', e => $$('.tilt', scope).forEach(c => {
      const r = c.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / innerWidth, dy = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      c.style.setProperty('--ry', (dx * 30).toFixed(2) + 'deg'); c.style.setProperty('--rx', (-dy * 30).toFixed(2) + 'deg');
    }));
    scope.addEventListener('pointerleave', () => $$('.tilt', scope).forEach(c => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); }));
  });

  /* ---------- page-turn books ---------- */
  const heroEl = $('#heroBook'), modeEl = $('#modeBook');
  const hint = $('.hint');
  if (window.Curlbook) {
    const hero = new Curlbook(heroEl, { onchange: () => hint.classList.add('gone') });
    heroEl.addEventListener('pointerdown', () => hint.classList.add('gone'), { once: true });
    let hintTimer = 0;
    new IntersectionObserver(es => es.forEach(e => {
      clearInterval(hintTimer);
      if (e.isIntersecting && !reduce) { setTimeout(() => hero.hint(), 1400); hintTimer = setInterval(() => hero.hint(), 6500); }
    }), { threshold: .5 }).observe(heroEl);

    const folio = $('[data-folio]');
    const mode = new Curlbook(modeEl, { onchange: i => {
      folio.textContent = ((i % 6) + 6) % 6 + 1; folio.classList.remove('tick'); void folio.offsetWidth; folio.classList.add('tick');
    } });
    $$('[data-turn]').forEach(b => b.addEventListener('click', () => b.dataset.turn === 'next' ? mode.next() : mode.prev()));
    const tabs = $$('.turn-modes [data-mode]');
    tabs.forEach(t => t.addEventListener('click', () => {
      tabs.forEach(x => x.setAttribute('aria-selected', x === t));
      mode.setMode(t.dataset.mode);
      $('.turn-controls .folio').style.visibility = t.dataset.mode === 'scroll' ? 'hidden' : '';
      if (t.dataset.mode !== 'scroll') setTimeout(() => mode.next(), 180);
    }));
    $('.turn-modes').addEventListener('keydown', e => {
      const i = tabs.indexOf(document.activeElement); if (i < 0) return;
      const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); n.click(); }
    });
  }

  /* ---------- themes: ink spreads from the tap ---------- */
  const tp = $('[data-theme-page]');
  if (tp) $$('.swatches button').forEach(b => b.addEventListener('click', e => {
    const th = b.dataset.theme; if (tp.dataset.theme === th) return;
    $$('.swatches button').forEach(x => x.setAttribute('aria-checked', x === b));
    const r = tp.getBoundingClientRect(), br = b.getBoundingClientRect();
    const x = (e.clientX || br.left + br.width / 2) - r.left, y = (e.clientY || br.top) - r.top;
    const rad = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    $$('.ink', tp).forEach(x => x.remove());
    const ink = tp.cloneNode(true);
    ink.removeAttribute('data-theme-page'); ink.dataset.theme = th; ink.classList.add('ink'); ink.setAttribute('aria-hidden', 'true');
    ink.style.cssText = 'position:absolute;inset:0;margin:0;box-shadow:none';
    tp.appendChild(ink);
    const done = () => { tp.dataset.theme = th; ink.remove(); };
    if (reduce || !ink.animate) return done();
    ink.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${rad}px at ${x}px ${y}px)` }], { duration: 620, easing: 'cubic-bezier(.2,0,0,1)' }).onfinish = done;
  }));

  /* ---------- ribbon bookmark ---------- */
  const RIB = { amber: '#FFB35C', coral: '#FF7A70', rose: '#FF8FC0', violet: '#B69CFF', sky: '#6CC4FF', teal: '#46D6C2', moss: '#A3D16A', silver: '#C9C4D3' };
  const DEEP = { amber: '#B5651A', coral: '#D9483D', rose: '#D2457F', violet: '#7B5CE0', sky: '#1F7FD1', teal: '#13897A', moss: '#5E8A22', silver: '#6E6880' };
  const rp = $('[data-ribbon-page]'), rib = rp && $('.ribbon', rp), rc = $('.ribbon-colors'), dropBtn = $('[data-ribbon-drop]');
  if (rib) {
    let on = false, col = 'coral';
    rib.style.setProperty('--rib', DEEP[col]);
    rc.innerHTML = Object.keys(RIB).map(k => `<button role="radio" aria-checked="${k === col}" aria-label="${k}" data-c="${k}" style="--c:${RIB[k]}"></button>`).join('');
    const drop = () => {
      on = true; rib.classList.add('on'); dropBtn.textContent = 'Remove ribbon';
      if (reduce || !rib.animate) return;
      rib.animate([
        { transform: 'translateY(-110%) scaleY(1)', easing: 'cubic-bezier(.5,0,.9,.6)' },
        { transform: 'translateY(6px) scaleY(1.06)', offset: .32, easing: 'cubic-bezier(.2,0,0,1)' },
        { transform: 'translateY(-4px) scaleY(.98)', offset: .52 },
        { transform: 'translateY(2px) scaleY(1.01)', offset: .72 },
        { transform: 'translateY(0) scaleY(1)' }
      ], { duration: 780 });
      navigator.vibrate && navigator.vibrate(10);
    };
    const lift = () => {
      on = false; dropBtn.textContent = 'Drop ribbon';
      const fin = () => rib.classList.remove('on');
      if (reduce || !rib.animate) return fin();
      rib.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(4px)', offset: .2 }, { transform: 'translateY(-110%) scaleY(.92)' }], { duration: 300, easing: 'cubic-bezier(.3,0,.8,.15)' }).onfinish = fin;
    };
    dropBtn.addEventListener('click', () => on ? lift() : drop());
    rp.addEventListener('click', e => { const r = rp.getBoundingClientRect(); if (e.clientX > r.right - 70 && e.clientY < r.top + 70) on ? lift() : drop(); });
    rc.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      col = b.dataset.c; $$('button', rc).forEach(x => x.setAttribute('aria-checked', x === b));
      rib.style.setProperty('--rib', DEEP[col]);
      if (!on) return drop();
      if (!reduce && rib.animate) rib.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-5deg)', offset: .3 }, { transform: 'rotate(3deg)', offset: .65 }, { transform: 'rotate(0)' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1.12)' });
    });
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { setTimeout(drop, 500); o.disconnect(); } }), { threshold: .6 }).observe(rp);
  }

  /* ---------- read aloud: light each sentence in turn ---------- */
  const al = $('[data-aloud]');
  if (al) {
    const parts = [];
    al.childNodes.forEach(n => {
      if (n.nodeType === 3) (n.textContent.match(/[^.!?]+[.!?]+/g) || []).forEach(s => parts.push(`<span class="s">${s.trim()}</span>`));
      else parts.push(`<span class="s">${n.outerHTML}</span>`);
    });
    al.innerHTML = parts.join(' ');
    const ss = $$('.s', al); let k = -1, t = 0;
    const tick = () => { ss.forEach(s => s.classList.remove('now')); k = (k + 1) % (ss.length + 1); if (k < ss.length) ss[k].classList.add('now'); };
    new IntersectionObserver(es => es.forEach(e => { clearInterval(t); if (e.isIntersecting && !reduce) { tick(); t = setInterval(tick, 2300); } })).observe(al);
  }

  /* ---------- Insights flashcards ---------- */
  const INSIGHTS = [
    { t: 'Meditations', a: 'Marcus Aurelius', h: 258, k: 'Events don\u2019t upset you. Your story about them does.', p: 'You rarely control what happens, but you always control the judgment you add to it. Drop the judgment and much of the hurt goes with it.' },
    { t: 'The Art of War', a: 'Sun Tzu', h: 10, k: 'The best win is the fight you never had to have.', p: 'Know the ground, know your rival and above all know yourself. Most contests are decided by preparation long before anyone makes a move.' },
    { t: 'Walden', a: 'Henry David Thoreau', h: 120, k: 'Simplify, and keep the difference.', p: 'Every thing you own asks for some of your time. Owning less leaves more of your life for the few things you would actually choose.' },
    { t: 'The Autobiography', a: 'Benjamin Franklin', h: 205, k: 'Practise one virtue at a time, and keep score.', p: 'Franklin picked a single habit each week and tracked it on a small chart. Small, measured practice added up to a changed character.' },
    { t: 'Letters from a Stoic', a: 'Seneca', h: 28, k: 'Guard your time more closely than your money.', p: 'People defend their property fiercely yet give their hours away to anyone who asks. Time is the one thing you can never earn back.' }
  ];
  const stage = $('[data-deck-stage]');
  if (stage) {
    let top = 0, busy = false;
    const total = INSIGHTS.length;
    $('[data-deck-total]').textContent = total;
    const make = i => {
      const c = INSIGHTS[i % total];
      const el = document.createElement('div');
      el.className = 'fc'; el.tabIndex = 0; el.setAttribute('role', 'button');
      el.setAttribute('aria-label', `${c.t} by ${c.a}. Press to flip.`);
      el.style.setProperty('--h', c.h);
      el.innerHTML = `<div class="face front"><small>Insight ${(i % total) + 1} of ${total}</small><h4>${c.t}</h4><span class="by">${c.a}</span>
        <span class="tap"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4"/></svg>Tap to flip</span></div>
        <div class="face back"><small>Key takeaway</small><h5>${c.k}</h5><p>${c.p}</p><span class="keep">${c.t} \u00b7 ${c.a}</span></div>`;
      el.addEventListener('click', () => { if (!el.dataset.gone) flip(el); });
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(el); } else if (e.key === 'ArrowRight') next(); });
      return el;
    };
    const flip = el => el.classList.toggle('flipped');
    const pose = () => $$('.fc', stage).forEach((el, j) => {
      el.style.zIndex = 10 - j;
      el.style.transform = j ? `translate3d(${j * 14}px,${j * -10}px,${-j * 50}px) rotate(${j * 3}deg)` : '';
      el.style.opacity = j > 2 ? 0 : 1 - j * .18;
      el.style.pointerEvents = j ? 'none' : '';
      el.tabIndex = j ? -1 : 0;
    });
    for (let j = 0; j < 4; j++) stage.appendChild(make(j));
    pose();
    const next = () => {
      if (busy) return; busy = true;
      const cur = $('.fc', stage);
      const was = cur.classList.contains('flipped');
      cur.dataset.gone = '1';
      cur.classList.remove('flipped');
      cur.style.transition = 'transform .6s cubic-bezier(.3,0,.8,.15), opacity .5s';
      cur.style.transform = `translate3d(120%,-30px,0) rotate(18deg)${was ? ' rotateY(180deg)' : ''}`;
      cur.style.opacity = 0;
      setTimeout(() => {
        cur.remove(); top++;
        stage.appendChild(make(top + 3));
        pose();
        $('[data-deck-index]').textContent = (top % total) + 1;
        busy = false;
      }, reduce ? 0 : 420);
    };
    $('[data-deck="next"]').addEventListener('click', next);
    $('[data-deck="flip"]').addEventListener('click', () => flip($('.fc', stage)));
    // swipe the top card away
    let sx = null;
    stage.addEventListener('pointerdown', e => { sx = e.clientX; });
    stage.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 60) next(); sx = null; });
  }

  /* ---------- quiz ---------- */
  const IC = {
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    cup: '<path d="M5 8h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v2M11 3v2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    wave: '<path d="M3 15c2 0 2-2 4.5-2S10 15 12 15s2-2 4.5-2 2.5 2 4.5 2M3 19c2 0 2-2 4.5-2S10 19 12 19s2-2 4.5-2 2.5 2 4.5 2M12 4l4 7H8z"/>',
    home: '<path d="M4 11 12 4l8 7v9H4zM10 20v-5h4v5"/>',
    city: '<path d="M4 20V9l5-3v14M9 20V4l6 3v13M15 20v-8l5 2v6M3 20h18"/>',
    mind: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'
  };
  const QS = [
    { q: 'What are you in the mood for?', key: 'mood', o: [['adventure', 'Adventure', 'compass'], ['ideas', 'Big ideas', 'bulb'], ['love', 'Love and manners', 'heart'], ['eerie', 'Something eerie', 'moon']] },
    { q: 'How much time do you have?', key: 'time', o: [['evening', 'An evening', 'cup'], ['weekend', 'A weekend', 'sun'], ['season', 'A whole season', 'cal']] },
    { q: 'Pick a place to be.', key: 'place', o: [['sea', 'The open sea', 'wave'], ['house', 'A country house', 'home'], ['city', 'A foggy city', 'city'], ['mind', 'Inside your own head', 'mind']] }
  ];
  const RECS = [
    { t: 'Treasure Island', a: 'Robert Louis Stevenson', h: 38, o: 'orn', mood: 'adventure', time: 'weekend', place: 'sea', why: 'A map, a mutiny and a cook you can\u2019t quite trust. It moves fast and never lets go.' },
    { t: 'Moby-Dick', a: 'Herman Melville', h: 205, o: 'orn', mood: 'adventure', time: 'season', place: 'sea', why: 'A long voyage worth taking slowly: part chase, part sermon, all ocean.' },
    { t: 'Pride and Prejudice', a: 'Jane Austen', h: 330, o: 'orn sq', mood: 'love', time: 'weekend', place: 'house', why: 'Sharp, funny and warm. Two proud people learn to read each other properly.' },
    { t: 'Persuasion', a: 'Jane Austen', h: 345, o: 'orn ln', mood: 'love', time: 'evening', place: 'sea', why: 'A quiet second chance at love, with the sea air of Lyme blowing through it.' },
    { t: 'Frankenstein', a: 'Mary Shelley', h: 150, o: 'orn ln', mood: 'eerie', time: 'weekend', place: 'mind', why: 'Less a monster story than a haunting one about making something and walking away.' },
    { t: 'Strange Case of Dr Jekyll and Mr Hyde', a: 'Robert Louis Stevenson', h: 260, o: 'orn sq', mood: 'eerie', time: 'evening', place: 'city', why: 'Fog, footsteps and a locked door. You can finish it before the tea goes cold.' },
    { t: 'Meditations', a: 'Marcus Aurelius', h: 258, o: 'orn', mood: 'ideas', time: 'evening', place: 'mind', why: 'Short notes an emperor wrote to himself. Read a page, then think about it all day.' },
    { t: 'Walden', a: 'Henry David Thoreau', h: 84, o: 'orn ln', mood: 'ideas', time: 'season', place: 'house', why: 'Two years in a cabin by a pond, and a gentle case for wanting less.' },
    { t: 'The Adventures of Sherlock Holmes', a: 'Arthur Conan Doyle', h: 20, o: 'orn sq', mood: 'adventure', time: 'evening', place: 'city', why: 'Twelve tidy mysteries in gaslit London. One a night is the perfect dose.' },
    { t: 'Dracula', a: 'Bram Stoker', h: 352, o: 'orn', mood: 'eerie', time: 'season', place: 'house', why: 'Told in letters and diaries, it creeps up on you one entry at a time.' }
  ];
  const qc = $('[data-quiz]');
  if (qc) {
    const body = $('.quiz-body', qc), prog = $('.quiz-progress', qc);
    let step = 0, ans = {};
    const swap = html => {
      const old = $('.q-step', body);
      const put = () => { body.innerHTML = html; const f = $('button', body); f && step > 0 && f.focus({ preventScroll: true }); };
      if (old && !reduce) { old.classList.add('out'); setTimeout(put, 260); } else put();
    };
    const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
    const ask = () => {
      const Q = QS[step];
      prog.style.setProperty('--q', step / QS.length);
      swap(`<div class="q-step"><small>Question ${step + 1} of ${QS.length}</small><h3>${Q.q}</h3>
        <div class="q-opts">${Q.o.map((o, i) => `<button style="--i:${i}" data-v="${o[0]}"><span class="em">${svg(o[2])}</span>${o[1]}</button>`).join('')}</div></div>`);
    };
    const result = () => {
      prog.style.setProperty('--q', 1);
      const score = b => (b.mood === ans.mood ? 4 : 0) + (b.time === ans.time ? 2 : 0) + (b.place === ans.place ? 2 : 0);
      const best = RECS.slice().sort((a, b) => score(b) - score(a))[0];
      swap(`<div class="q-step q-result"><div class="cover" style="--h:${best.h}"><i class="${best.o}"></i><span>${best.t}</span></div>
        <div><small>Your next read</small><h3>${best.t}</h3><p class="by">${best.a}</p><p class="why">${best.why}</p>
        <div class="row"><a class="btn btn-primary" href="#download">Read it in Lectio</a><button class="btn btn-ghost" data-restart>Take it again</button></div></div></div>`);
      if (!reduce) setTimeout(() => {
        const cf = document.createElement('div'); cf.className = 'confetti';
        const cols = ['#FFB35C', '#FF7A70', '#B69CFF', '#6CC4FF', '#46D6C2', '#A3D16A'];
        cf.innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="background:${cols[i % 6]};--x:${(Math.random() - .5) * 600}px;--y:${(Math.random() - .7) * 360}px;--r:${Math.random() * 720 - 360}deg;animation-delay:${Math.random() * .15}s"></i>`).join('');
        qc.appendChild(cf); setTimeout(() => cf.remove(), 1800);
      }, 300);
    };
    body.addEventListener('click', e => {
      if (e.target.closest('[data-restart]')) { step = 0; ans = {}; ask(); return; }
      const b = e.target.closest('.q-opts button'); if (!b) return;
      $$('.q-opts button', body).forEach(x => x.disabled = true);
      b.classList.add('pick');
      ans[QS[step].key] = b.dataset.v; step++;
      setTimeout(() => step < QS.length ? ask() : result(), reduce ? 0 : 320);
    });
    ask();
  }

  /* ---------- downloads ---------- */
  const ua = navigator.userAgent;
  const os = /Android/i.test(ua) ? 'android' : /Windows/i.test(ua) ? 'windows' : null;
  const dlA = $('[data-dl="android"]'), dlW = $('[data-dl="windows"]');
  if (os) {
    (os === 'android' ? dlA : dlW).classList.add('mine');
    $('[data-dl-primary] span').textContent = os === 'android' ? 'Download for Android' : 'Download for Windows';
  }
  const primary = $('[data-dl-primary]');
  const fmt = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB';
  function apply(rel) {
    if (!rel || !rel.tag_name) return;
    const assets = rel.assets || [];
    const apk = assets.find(a => /\.apk$/i.test(a.name));
    const win = assets.find(a => /setup.*\.exe$/i.test(a.name)) || assets.find(a => /\.msi$/i.test(a.name)) || assets.find(a => /\.exe$/i.test(a.name));
    const v = rel.tag_name.replace(/^v/i, '');
    if (apk) { dlA.href = apk.browser_download_url; $('[data-dl-meta]', dlA).textContent = `Version ${v} \u00b7 APK \u00b7 ${fmt(apk.size)}`; }
    if (win) { dlW.href = win.browser_download_url; $('[data-dl-meta]', dlW).textContent = `Version ${v} \u00b7 ${/\.msi$/i.test(win.name) ? 'MSI' : 'Installer'} \u00b7 ${fmt(win.size)}`; }
    $('[data-version]').textContent = `Version ${v} \u00b7 Free for Android and Windows`;
    $('[data-version-line]').textContent = `Version ${v} is out now, free for Android and Windows.`;
    if (os === 'android' && apk) primary.href = apk.browser_download_url;
    if (os === 'windows' && win) primary.href = win.browser_download_url;
  }
  try {
    const c = JSON.parse(sessionStorage.getItem('lectio-rel') || 'null');
    if (c && Date.now() - c.t < 6e5) apply(c.r);
    else fetch(API, { headers: { Accept: 'application/vnd.github+json' } })
      .then(r => r.ok ? r.json() : null)
      .then(r => { if (r) { sessionStorage.setItem('lectio-rel', JSON.stringify({ t: Date.now(), r: { tag_name: r.tag_name, assets: (r.assets || []).map(a => ({ name: a.name, size: a.size, browser_download_url: a.browser_download_url })) } })); apply(r); } })
      .catch(() => {});
  } catch (_) {}
  [dlA, dlW].forEach(a => a && !a.href && (a.href = RELEASES));
})();

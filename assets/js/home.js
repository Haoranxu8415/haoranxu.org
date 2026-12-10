/**
 * home.js — the home page: the kit around the print, the latest line, the three doors, the depth.
 * Depends on: data.js (WORKS, POSTS, localDate, formatDate). Runs deferred, after main.js.
 */
(() => {
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const phone = () => innerWidth <= 760;

  /* ── The kit: nine pieces as solid gold blocks (painted with the gradients in the navbar partial) ── */
  const KIT = [
    { name: 'Sony α7R III', what: 'full-frame', vb: [160, 110], svg:
      `<path d="M62 36L71 14H101L110 36Z" fill="url(#body)"/>` +
      `<rect x="8" y="34" width="144" height="68" rx="16" fill="url(#body)"/>` +
      `<rect x="8" y="34" width="34" height="68" rx="16" fill="url(#deep)" opacity=".55"/>` +
      `<rect x="22" y="24" width="16" height="10" rx="4" fill="url(#deep)"/>` +
      `<circle cx="98" cy="68" r="28" fill="url(#deep)"/><circle cx="98" cy="68" r="21" fill="url(#glow)"/><circle cx="98" cy="68" r="9" fill="#9C7A45" opacity=".5"/>` },
    { name: 'Canon 5D Mark IV', what: 'full-frame DSLR', vb: [170, 124], svg:
      `<path d="M62 44L76 10H114L128 44Z" fill="url(#body)"/>` +
      `<rect x="6" y="42" width="158" height="76" rx="18" fill="url(#body)"/>` +
      `<rect x="6" y="42" width="38" height="76" rx="18" fill="url(#deep)" opacity=".55"/>` +
      `<circle cx="100" cy="80" r="32" fill="url(#deep)"/><circle cx="100" cy="80" r="24" fill="url(#glow)"/><circle cx="100" cy="80" r="11" fill="#9C7A45" opacity=".5"/>` },
    { name: '70–200mm', what: 'telephoto', vb: [240, 80], svg:
      `<rect x="2" y="27" width="12" height="26" rx="4" fill="url(#deep)"/>` +
      `<rect x="12" y="18" width="176" height="44" rx="22" fill="url(#body)"/>` +
      `<rect x="44" y="14" width="44" height="52" rx="12" fill="url(#deep)"/>` +
      `<rect x="100" y="12" width="14" height="56" rx="7" fill="url(#lit)"/>` +
      `<rect x="128" y="15" width="34" height="50" rx="12" fill="url(#deep)"/>` +
      `<path d="M182 16Q182 12 186 11L230 6Q236 6 236 12V68Q236 74 230 74L186 69Q182 68 182 64Z" fill="url(#lit)"/>` },
    { name: '24–105mm', what: 'standard zoom', vb: [164, 84], svg:
      `<rect x="2" y="29" width="12" height="26" rx="4" fill="url(#deep)"/>` +
      `<rect x="12" y="18" width="124" height="48" rx="24" fill="url(#body)"/>` +
      `<rect x="32" y="14" width="40" height="56" rx="12" fill="url(#deep)"/>` +
      `<rect x="84" y="16" width="24" height="52" rx="10" fill="url(#deep)" opacity=".8"/>` +
      `<rect x="130" y="12" width="28" height="60" rx="12" fill="url(#lit)"/>` },
    { name: '50mm f/1.2', what: 'fast prime', vb: [130, 100], svg:
      `<rect x="2" y="34" width="10" height="32" rx="4" fill="url(#deep)"/>` +
      `<rect x="10" y="16" width="88" height="68" rx="22" fill="url(#body)"/>` +
      `<rect x="40" y="12" width="36" height="76" rx="12" fill="url(#deep)"/>` +
      `<rect x="92" y="8" width="30" height="84" rx="14" fill="url(#lit)"/>` },
    { name: 'iPhone 17 Pro Max', what: 'always there', vb: [86, 164], svg:
      `<rect x="6" y="4" width="74" height="156" rx="20" fill="url(#body)"/>` +
      `<rect x="12" y="10" width="62" height="52" rx="14" fill="url(#deep)"/>` +
      `<circle cx="28" cy="24" r="10" fill="url(#glow)"/><circle cx="28" cy="48" r="10" fill="url(#glow)"/><circle cx="52" cy="36" r="10" fill="url(#glow)"/>` +
      `<circle cx="64" cy="20" r="3.5" fill="#FFF3DA"/>` },
    { name: 'DJI Pocket 4P', what: 'pocket gimbal', vb: [72, 164], svg:
      `<rect x="20" y="62" width="32" height="98" rx="16" fill="url(#body)"/>` +
      `<rect x="30" y="44" width="12" height="24" rx="5" fill="url(#deep)"/>` +
      `<circle cx="36" cy="32" r="24" fill="url(#deep)"/><circle cx="36" cy="32" r="16" fill="url(#glow)"/><circle cx="36" cy="32" r="6" fill="#9C7A45" opacity=".5"/>` +
      `<rect x="28" y="82" width="16" height="22" rx="5" fill="url(#lit)" opacity=".8"/>` },
    { name: 'DJI RS 3', what: 'stabilizer', vb: [150, 172], svg:
      `<rect x="62" y="98" width="28" height="70" rx="14" fill="url(#body)"/>` +
      `<rect x="50" y="86" width="52" height="16" rx="8" fill="url(#deep)"/>` +
      `<rect x="108" y="28" width="16" height="66" rx="8" fill="url(#body)"/>` +
      `<rect x="24" y="74" width="100" height="14" rx="7" fill="url(#body)"/>` +
      `<circle cx="116" cy="28" r="16" fill="url(#glow)"/>` +
      `<rect x="18" y="34" width="72" height="40" rx="11" fill="url(#deep)"/><circle cx="66" cy="54" r="13" fill="url(#glow)"/>` },
    { name: 'DJI Avata', what: 'FPV drone', vb: [150, 132], svg:
        [[36, 36], [114, 36], [36, 96], [114, 96]].map(([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="30" fill="url(#body)"/><circle cx="${x}" cy="${y}" r="22" fill="url(#glow)" opacity=".85"/><circle cx="${x}" cy="${y}" r="4" fill="#9C7A45"/>`).join('') +
      `<rect x="52" y="22" width="46" height="88" rx="22" fill="url(#deep)"/><circle cx="75" cy="30" r="9" fill="url(#glow)"/>` },
  ];
  const kitSVG = k => `<svg viewBox="0 0 ${k.vb[0]} ${k.vb[1]}" aria-hidden="true">${k.svg}</svg>`;

  // around the edges, as a share of the hero; fewer on a phone, beside the print
  //   [kit, left %, top %, width (vw), tilt]
  const DESK = [[0, 5, 9.5, 8.5, -7], [8, 80, 15, 9, 6], [2, 71, 70, 15, -3], [5, 11, 55, 4.6, 7], [4, 19, 70, 9, -4], [6, 89, 44, 3.8, 5]];
  const PHONE = [[0, 1, 41, 21, -7], [5, 84, 23, 10, 8], [6, 7, 25, 7, -5]];
  const kit = document.getElementById('kit');
  function layKit() {
    const set = phone() ? PHONE : DESK;
    kit.innerHTML = set.map(([i, l, t, w, r], n) =>
      `<div class="g" role="listitem" aria-label="${KIT[i].name}" style="--i:${n};left:${l}%;top:${t}%;` +
      `width:${phone() ? w + 'vw' : `clamp(${w * 9}px, ${w}vw, ${w * 15}px)`};transform:rotate(${r}deg)">` +
      `${kitSVG(KIT[i])}<span class="nmk">${KIT[i].name}</span></div>`).join('');
  }
  layKit();
  let lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== lastW && phone() !== (lastW <= 760)) layKit(); lastW = innerWidth; });

  /* ── The latest line: what I am researching, what I last wrote; alternating, still under the pointer ── */
  const byDate = (a, b) => localDate(b.date) - localDate(a.date);
  const works = [...WORKS].sort(byDate), posts = [...POSTS].sort(byDate);
  const lt = document.getElementById('latest');
  lt.innerHTML =
    `<a href="${works[0].href}" class="on"><span class="lk">Now researching</span><span class="seam">${works[0].title}</span></a>` +
    `<a href="notes.html#${posts[0].id}"><span class="lk">Lately writing</span><span class="seam">${posts[0].title}</span></a>`;
  const items = [...lt.children];
  // only the visible one can be tabbed to
  const sync = () => items.forEach(a => a.tabIndex = a.classList.contains('on') ? 0 : -1);
  sync();
  if (!REDUCED) {
    let i = 0, timer = 0;
    const next = () => {
      if (!document.hidden) { items[i].classList.remove('on'); i = (i + 1) % items.length; items[i].classList.add('on'); sync(); }
      timer = setTimeout(next, 3200);
    };
    const hold = () => clearTimeout(timer);
    const go = () => { clearTimeout(timer); timer = setTimeout(next, 3200); };
    lt.addEventListener('pointerenter', hold); lt.addEventListener('pointerleave', go);
    lt.addEventListener('focusin', hold); lt.addEventListener('focusout', go);
    timer = setTimeout(next, 3200);
  }

  /* ── Three doors: a glimpse of each section ── */
  const mini = n => `assets/images/gallery/mini/photo${n}.webp`;
  const when = iso => localDate(iso).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  const w = works[0], p = posts;
  document.getElementById('doors').innerHTML =
    `<a class="door glass lift" data-sc href="gallery.html"><p class="dk"><span>Photographs</span><span>4 series · 18 photographs</span></p><h2>Gallery</h2>` +
      `<div class="peek mosaic"><img src="${mini(6)}" alt="" loading="lazy"><img src="${mini(17)}" alt="" loading="lazy"><img src="${mini(13)}" alt="" loading="lazy"></div>` +
      `<p class="go"><span class="seam">Open the gallery</span> →</p></a>` +
    `<a class="door glass lift" data-sc href="works.html"><p class="dk"><span>Research</span><span>${works.length} works</span></p><h2>Works</h2>` +
      `<div class="peek"><p class="muted">Latest · ${w.tag}</p><p class="t"><span class="seam">${w.title}</span></p>` +
      (w.stats ? `<div class="stats">${w.stats.slice(0, 3).map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>` : '') +
      `<p class="go">All works →</p></div></a>` +
    `<a class="door glass lift" data-sc href="notes.html"><p class="dk"><span>Writing</span><span>${p.length} notes</span></p><h2>Notes</h2>` +
      `<div class="peek"><p class="muted">${when(p[0].date)}</p><p class="t"><span class="seam">${p[0].title}</span></p>` +
      `<p class="x">${p[1].title} · ${p[2].title}</p><p class="go">All notes →</p></div></a>`;
  window.revealIn?.(document.getElementById('doors'));

  /* ── Depth: the name, the print, the kit and the words drift apart with the pointer ──
     The pointer sets a target; every frame each layer moves a share of the way there, so a fast
     back-and-forth reads as one smooth curve instead of restarting a transition on every move. */
  const hero = document.getElementById('hero');
  const layers = [...hero.querySelectorAll('[data-d]')].map(el => ({ el, d: +el.dataset.d }));
  if (FINE && !REDUCED) {
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, last = 0;
    const frame = now => {
      // the same feel at any refresh rate: about 7% of the way per 60 Hz frame
      const dt = Math.min(64, now - (last || now)) || 16.7; last = now;
      const k = 1 - Math.pow(1 - 0.07, dt / 16.7);
      x += (tx - x) * k; y += (ty - y) * k;
      for (const { el, d } of layers)
        el.style.transform = `translate3d(${(x * d * 2).toFixed(2)}px, ${(y * d * 1.2).toFixed(2)}px, 0)`;
      if (Math.abs(tx - x) > 0.0005 || Math.abs(ty - y) > 0.0005) raf = requestAnimationFrame(frame);
      else { raf = 0; last = 0; }
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
    hero.addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; go(); });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; go(); });
  }

  /* ── More below: a glass capsule in the corner of the first screen ──
     A click glides down to the three doors and sets them in the middle of the space under the navbar
     pill; if they are taller than that space (a phone, where they stack), the first one stops 24 px under it.
     Touching the wheel, the trackpad or the screen on the way hands the page straight back. */
  const doors = document.getElementById('doors');
  const more = document.createElement('button');
  more.type = 'button'; more.className = 'more';
  more.innerHTML = 'Scroll<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M4 9l4 4 4-4" /></svg>';
  more.setAttribute('aria-label', 'Scroll down to the sections');
  document.body.appendChild(more);

  const NAV_B = 62;   // the bottom of the navbar pill once the page has scrolled (top 10 + height 52)
  const target = () => {
    const r = doors.getBoundingClientRect(), pad = parseFloat(getComputedStyle(doors).paddingTop) || 0;
    const top = r.top + pad + scrollY, h = r.bottom - r.top - pad, room = innerHeight - NAV_B;
    const y = h <= room - 48 ? top - NAV_B - (room - h) / 2 : top - NAV_B - 24;
    return Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight));
  };
  let glide = 0;
  const stop = () => { cancelAnimationFrame(glide); glide = 0; };
  ['wheel', 'touchstart', 'keydown'].forEach(t => addEventListener(t, stop, { passive: true }));
  const down = () => {
    const from = scrollY, to = target(), dist = to - from;
    if (REDUCED || Math.abs(dist) < 2) { scrollTo(0, to); return; }
    const dur = Math.min(1300, 700 + Math.abs(dist) * .45), t0 = performance.now();
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;   // in and out, so it starts and lands softly
    stop();
    const step = now => { const t = Math.min(1, (now - t0) / dur); scrollTo(0, from + dist * ease(t)); glide = t < 1 ? requestAnimationFrame(step) : 0; };
    glide = requestAnimationFrame(step);
  };
  more.addEventListener('click', down);

  // only on a fresh visit at the top: a page that comes back already scrolled never shows it
  const away = () => scrollY > 40;
  const leave = () => { if (!away()) return; more.classList.add('gone'); removeEventListener('scroll', leave); setTimeout(() => more.remove(), 600); };
  addEventListener('scroll', leave, { passive: true });
  // and only where it covers no words: on a short phone the text reaches the corner, and running past the
  // edge already says there is more
  const covers = () => {
    const m = more.getBoundingClientRect();
    const walk = document.createTreeWalker(hero, NodeFilter.SHOW_TEXT), r = document.createRange();
    for (let t; (t = walk.nextNode());) {
      if (!t.data.trim()) continue;
      r.selectNodeContents(t);
      for (const b of r.getClientRects())   // each line of words, not the whole block it sits in
        if (b.width && b.right > m.left - 8 && b.left < m.right + 8 && b.bottom > m.top - 8 && b.top < m.bottom + 8) return true;
    }
    return false;
  };
  setTimeout(() => { if (away() || covers()) { more.remove(); removeEventListener('scroll', leave); } else more.classList.add('on'); }, 1400);
})();

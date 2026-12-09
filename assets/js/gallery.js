/**
 * gallery.js — the glass covers filter the wall; the viewer (arrows either side, swipe on a phone,
 * ← / → / Esc on a keyboard). gallery.html#photoN opens that photograph.
 * The wall itself is plain HTML in gallery.html, so it is all there without this script.
 */
(() => {
  const SERIES = window.SERIES || [];
  const wall = document.getElementById('wall');
  const covers = document.getElementById('covers');
  const story = document.getElementById('story');
  const all = [...wall.querySelectorAll('.pf')];
  const large = a => a.getAttribute('href');
  const thumb = a => a.querySelector('img').getAttribute('src');

  /* ── Covers: show one series, or all ── */
  function filter(s) {
    covers.querySelectorAll('.cover').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === s));
    all.forEach(a => (a.hidden = s !== 'all' && a.dataset.s !== s));
    const b = covers.querySelector(`.cover[data-s="${s}"]`);
    story.innerHTML = s === 'all' ? '' :
      `${SERIES[+s].meta} · ${all.filter(a => !a.hidden).length} photographs` +
      (b.dataset.story ? ` · <a class="seam" href="${b.dataset.story}">The story →</a>` : '');
    // the photos that just appeared stand up again
    all.filter(a => !a.hidden).forEach(a => a.classList.remove('seen', 'done'));
    window.revealIn?.(wall);
  }
  covers.addEventListener('click', e => { const b = e.target.closest('.cover'); if (b) filter(b.dataset.s); });

  /* ── The shelf: which ends have more, the arrows, the track; the series you pick slides fully into view ── */
  const shelf = document.getElementById('shelf');
  if (shelf) {
    const bar = shelf.querySelector('.shelf-bar i');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const how = () => (reduce.matches ? 'auto' : 'smooth');
    const pad = () => parseFloat(getComputedStyle(covers).scrollPaddingLeft) || 0;
    const sync = () => {
      const max = covers.scrollWidth - covers.clientWidth, x = covers.scrollLeft, can = max > 2;
      shelf.classList.toggle('can', can);
      shelf.classList.toggle('more-l', can && x > 2);
      shelf.classList.toggle('more-r', can && x < max - 2);
      // the arrows sit level with the middle of the pictures
      const ci = covers.querySelector('.cover[aria-pressed="false"] .ci');
      if (ci) shelf.style.setProperty('--mid', ci.getBoundingClientRect().top + ci.offsetHeight / 2 - shelf.getBoundingClientRect().top + 'px');
      if (can) {
        const f = covers.clientWidth / covers.scrollWidth;
        bar.style.setProperty('--bw', f * 100 + '%');
        bar.style.setProperty('--bx', (x / max) * (1 / f - 1) * 100 + '%');
      }
    };
    covers.addEventListener('scroll', sync, { passive: true });
    new ResizeObserver(sync).observe(covers);
    sync();
    // a page at a time, landing on a card's edge and never past the end (a smooth scroll aimed beyond
    // the end does not move at all while the row snaps); at the end the row gives a little
    const page = dir => {
      const max = covers.scrollWidth - covers.clientWidth, x = covers.scrollLeft;
      if ((dir > 0 && x >= max - 2) || (dir < 0 && x <= 2)) {
        const c = dir > 0 ? 'bump-r' : 'bump-l';
        covers.classList.remove('bump-l', 'bump-r'); covers.offsetWidth; covers.classList.add(c);
        return;
      }
      const p = pad(), o = covers.getBoundingClientRect(), view = covers.clientWidth - 2 * p;
      const cards = [...covers.querySelectorAll('.cover')].map(c => {
        const r = c.getBoundingClientRect(), v = r.left - o.left + x - p;
        return [v, v + r.width];
      });
      const to = dir > 0
        ? Math.min(max, (cards.find(([, e]) => e > x + view + 1) || [max])[0])   // the first card not wholly in view leads
        : Math.max(0, (cards.find(([v]) => v >= x - view - 1) || [0])[0]);      // a screen back, on a card's edge
      covers.scrollTo({ left: to, behavior: how() });
    };
    shelf.querySelector('.prev').addEventListener('click', () => page(-1));
    shelf.querySelector('.next').addEventListener('click', () => page(1));
    covers.addEventListener('animationend', () => covers.classList.remove('bump-l', 'bump-r'));
    covers.addEventListener('click', e => {
      const b = e.target.closest('.cover');
      if (!b) return;
      const r = b.getBoundingClientRect(), o = covers.getBoundingClientRect(), p = pad();
      if (r.left < o.left + p - 1 || r.right > o.right - p + 1) b.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: how() });
    });
  }

  /* ── The viewer ── */
  const lb = document.getElementById('lb');
  const img = document.getElementById('lbimg');
  let list = all, i = 0, opener = null;

  function fill() {
    const a = list[i], im = a.querySelector('img');
    img.src = thumb(a);                       // the thumbnail at once, the large copy when it arrives
    img.alt = im.alt;
    const pre = new Image();
    pre.onload = () => { if (list[i] === a) img.src = pre.src; };
    pre.src = large(a);
    document.getElementById('lbt').textContent = im.alt;
    const s = SERIES[+a.dataset.s];
    document.getElementById('lbs').textContent = s ? `${s.title} · ${s.meta}` : '';
    document.getElementById('lbe').textContent = a.dataset.ex || '';
    history.replaceState(null, '', '#' + a.id);
  }
  function open(a) {
    list = all.filter(x => !x.hidden);
    i = Math.max(0, list.indexOf(a));
    opener = a;
    fill();
    lb.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
    document.getElementById('lbx').focus({ preventScroll: true });
  }
  function close() {
    if (!lb.classList.contains('open')) return;
    lb.classList.remove('open');
    document.documentElement.style.overflow = '';
    history.replaceState(null, '', location.pathname + location.search);
    (list[i] || opener)?.focus({ preventScroll: true });
  }
  const step = d => { i = (i + d + list.length) % list.length; fill(); };

  wall.addEventListener('click', e => {
    const a = e.target.closest('a.pf');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    open(a);
  });
  document.getElementById('lbx').addEventListener('click', close);
  document.getElementById('lbp').addEventListener('click', () => step(-1));
  document.getElementById('lbn').addEventListener('click', () => step(1));
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('fr')) close(); });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'Tab') {               // keep focus inside the viewer
      const f = [...lb.querySelectorAll('button')];
      const k = f.indexOf(document.activeElement);
      if (e.shiftKey && k <= 0) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && k === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  // swipe left / right on a phone; a mostly vertical drag is left alone
  let sx = null, sy = null;
  lb.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) { sx = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* ── gallery.html#photoN opens that photograph ── */
  const fromHash = () => {
    const a = location.hash && document.getElementById(location.hash.slice(1));
    if (a && a.classList.contains('pf')) open(a);
  };
  fromHash();
  addEventListener('hashchange', fromHash);
})();

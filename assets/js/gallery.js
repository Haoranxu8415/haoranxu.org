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

    /* Pull past an end (or at all, when every series fits) and the row follows a little, harder the
       further it goes, then springs back: a trackpad swipe, a mouse drag, a finger */
    const LIMIT = 64;
    const damp = d => Math.sign(d) * LIMIT * (1 - 1 / (Math.abs(d) / LIMIT * .6 + 1));
    const maxX = () => Math.max(0, covers.scrollWidth - covers.clientWidth);
    let pull = 0;
    const stretch = d => { pull = d; covers.style.transition = 'none'; covers.style.transform = d ? `translateX(${damp(d)}px)` : ''; };
    const release = () => {
      if (!pull) return;
      pull = 0;
      covers.style.transition = reduce.matches ? 'none' : 'transform .4s cubic-bezier(.25, 1.3, .5, 1)';
      covers.style.transform = '';
    };
    // trackpad: sideways swipes that the row cannot take any further. Once the fingers lift, the swipe
    // runs on by itself for a second, each step a little smaller: the row springs back at the first
    // of those and lets the rest of that swipe pass. A fresh push (harder, or the other way) is a new
    // swipe at once, even while the last one is still running out
    let last = 0, lastSign = 0, fading = 0, coasting = false, quiet;
    const reset = () => { coasting = false; last = 0; lastSign = 0; fading = 0; };
    covers.addEventListener('wheel', e => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      const x = covers.scrollLeft, max = maxX(), d = Math.abs(e.deltaX), sign = Math.sign(e.deltaX);
      clearTimeout(quiet);
      quiet = setTimeout(() => { reset(); release(); }, 90);
      if (sign !== lastSign || d > last * 1.3 + 1) { coasting = false; fading = 0; }
      else if (d < last) fading++;
      else if (d > last) fading = 0;
      last = d; lastSign = sign;
      if ((e.deltaX < 0 && x <= 1) || (e.deltaX > 0 && x >= max - 1)) {
        e.preventDefault();                              // and the browser does not take it as Back or Forward
        if (coasting || (pull && fading >= 3)) { coasting = true; release(); return; }
        stretch(pull - e.deltaX);
      } else if (pull) release();
    }, { passive: false });
    // mouse: drag the row along; past an end it stretches. A drag is not a click on a series
    let drag = null, dragged = false;
    covers.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { x0: e.clientX, s0: covers.scrollLeft, id: e.pointerId, on: false };
    });
    covers.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0;
      if (!drag.on) {
        if (Math.abs(dx) < 6) return;
        drag.on = true; dragged = true;
        try { covers.setPointerCapture(e.pointerId); } catch (_) {}
        covers.style.scrollSnapType = 'none';
        shelf.classList.add('dragging');
      }
      const want = drag.s0 - dx, max = maxX();
      covers.scrollLeft = Math.min(max, Math.max(0, want));
      stretch(want < 0 ? -want : want > max ? max - want : 0);
    });
    const drop = () => {
      if (!drag) return;
      const was = drag.on; drag = null;
      if (!was) return;
      shelf.classList.remove('dragging');
      release();
      // settle on the nearest card, then let the row snap again
      const p = pad(), o = covers.getBoundingClientRect(), x = covers.scrollLeft, max = maxX();
      const starts = [...covers.querySelectorAll('.cover')].map(c => Math.min(max, c.getBoundingClientRect().left - o.left + x - p));
      const to = starts.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a), 0);
      covers.scrollTo({ left: to, behavior: how() });
      const back = () => (covers.style.scrollSnapType = '');
      if (Math.abs(to - x) < 1) back(); else covers.addEventListener('scrollend', back, { once: true });
      setTimeout(back, 800);                          // in case scrollend never comes
    };
    covers.addEventListener('pointerup', drop);
    covers.addEventListener('pointercancel', drop);
    covers.addEventListener('click', e => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, { capture: true });
    covers.addEventListener('pointerdown', () => (dragged = false), { capture: true });
    // finger: when every series fits the row has nothing to scroll, so it stretches instead
    let t = null;
    covers.addEventListener('touchstart', e => { t = maxX() <= 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, side: null } : null; }, { passive: true });
    covers.addEventListener('touchmove', e => {
      if (!t) return;
      const dx = e.touches[0].clientX - t.x, dy = e.touches[0].clientY - t.y;
      if (t.side === null) { if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return; t.side = Math.abs(dx) > Math.abs(dy); }
      if (t.side) stretch(dx);
    }, { passive: true });
    covers.addEventListener('touchend', () => { t = null; release(); }, { passive: true });
    covers.addEventListener('touchcancel', () => { t = null; release(); }, { passive: true });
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

/**
 * notes.js — the Notes page: an index of titles; a note rises as a frosted glass sheet.
 * Depends on: data.js (POSTS, localDate, formatDate), marked.js (deferred in <head>, runs first).
 *
 * To add a note: drop a .md file in /posts/ and add one entry to POSTS in data.js —
 * the index, the count and the home page's "Lately writing" line all follow.
 *
 * notes.html#post-N opens that note (the home page links there). The note bodies load from
 * /posts/, which robots.txt keeps out of search on purpose.
 */
(() => {
  if (typeof POSTS === 'undefined') return;
  const P = [...POSTS].sort((a, b) => localDate(b.date) - localDate(a.date));
  const list = document.getElementById('list');
  const sheet = document.getElementById('sheet');
  const pg = document.getElementById('pg');
  const bg = sheet.querySelector('.bg');

  // A line of the old front-matter style, if a file still carries one
  const strip = md => md.replace(/^(title|date|tags):.*$/gim, '').trim();
  const words = md => md.replace(/[#*`[\]()>_~-]/g, '').split(/\s+/).filter(Boolean).length;
  // The first paragraph that isn't a heading: the line under the title in the index
  const leadOf = md => (md.split(/\n\s*\n/).find(s => s.trim() && !/^\s*[#>]/.test(s)) || '').replace(/[*_`]/g, '').trim();

  const ys = P.map(p => p.date.slice(0, 4));
  document.getElementById('count').textContent =
    `${P.length} notes, ${ys.at(-1)} – ${ys[0]}. Things I thought about long enough to write down.`;

  // The index first, from data.js alone; each line's opening sentence and length fill in as the files arrive
  list.innerHTML = P.map((p, i) =>
    `<a href="#${p.id}" data-i="${i}" data-sc><time class="d" datetime="${p.date}">${formatDate(p.date)}</time>` +
    `<div><h2>${p.title}</h2><p></p></div><span class="t"></span></a>`).join('');
  window.revealIn?.(list);
  const rows = [...list.children];

  const texts = P.map((p, i) => fetch(p.file)
    .then(r => { if (!r.ok) throw new Error(`${r.status} — ${p.file}`); return r.text(); })
    .then(md => {
      md = strip(md);
      p.md = md;
      p.mins = Math.max(1, Math.ceil(words(md) / 200));
      rows[i].querySelector('p').textContent = leadOf(md);
      rows[i].querySelector('.t').textContent = `${p.mins} min read`;
      return md;
    }));

  /* ── The sheet ── */
  let current = -1, opener = null;
  const meta = p => `<span class="k">${formatDate(p.date)} · <b>${p.tags}</b>${p.mins ? ` · ${p.mins} min` : ''}</span>`;
  async function openSheet(i, fromList = true) {
    const p = P[i], earlier = P[i + 1], later = P[i - 1];
    current = i;
    if (fromList) opener = rows[i];
    let body;
    try { body = marked.parse(await texts[i]); }
    catch (err) { body = `<p>Could not load this note. (${err.message})</p>`; }
    if (current !== i) return;
    pg.innerHTML =
      `<span class="grab" aria-hidden="true"></span><button class="x glass" aria-label="Close">✕</button>` +
      `${meta(p)}<h2 id="sheet-t">${p.title}</h2><div class="prose">${body}</div>` +
      `<p class="end">${formatDate(p.date)}</p>` +
      `<div class="nx">` +
        (earlier ? `<button data-i="${i + 1}"><span class="k">← Earlier</span><br><span class="seam">${earlier.title}</span></button>` : '<span></span>') +
        (later ? `<button class="later" data-i="${i - 1}"><span class="k">Later →</span><br><span class="seam">${later.title}</span></button>` : '') +
      `</div>`;
    pg.querySelectorAll('.prose a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
    pg.scrollTop = 0;
    sheet.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
    history.replaceState(null, '', '#' + p.id);
    pg.focus({ preventScroll: true });
  }
  function closeSheet() {
    if (!sheet.classList.contains('open')) return;
    sheet.classList.remove('open');
    document.documentElement.style.overflow = '';
    history.replaceState(null, '', location.pathname + location.search);
    (rows[current] || opener)?.focus({ preventScroll: true });
    current = -1;
  }

  list.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    openSheet(+a.dataset.i);
  });
  sheet.addEventListener('click', e => {
    if (e.target === bg || e.target.closest('.x')) return closeSheet();
    const b = e.target.closest('.nx button');
    if (b) openSheet(+b.dataset.i, false);
  });
  addEventListener('keydown', e => {
    if (!sheet.classList.contains('open')) return;
    if (e.key === 'Escape') closeSheet();
    else if (e.key === 'Tab') {               // keep focus inside the sheet
      const f = [...pg.querySelectorAll('button, a[href]')];
      const k = f.indexOf(document.activeElement);
      if (e.shiftKey && k <= 0) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && k === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ── On a phone: pull the sheet down from its top to put it away ── */
  let sy = null, dy = 0;
  pg.addEventListener('touchstart', e => {
    sy = pg.scrollTop <= 0 ? e.touches[0].clientY : null;
    dy = 0;
    pg.style.transition = 'none';
  }, { passive: true });
  pg.addEventListener('touchmove', e => {
    if (sy == null) return;
    dy = Math.max(0, e.touches[0].clientY - sy);
    if (dy > 0) {
      e.preventDefault();
      pg.style.transform = `translate(-50%, ${dy}px)`;
      bg.style.opacity = Math.max(.2, 1 - dy / 400);
    }
  }, { passive: false });
  pg.addEventListener('touchend', () => {
    pg.style.transition = ''; pg.style.transform = ''; bg.style.opacity = '';
    if (sy != null && dy > 110) closeSheet();
    sy = null;
  });

  /* ── notes.html#post-N opens that note ── */
  const fromHash = () => {
    const i = P.findIndex(p => '#' + p.id === location.hash);
    if (i >= 0) openSheet(i);
  };
  fromHash();
  addEventListener('hashchange', fromHash);
})();

/**
 * main.js — on every page: the navbar, the phone menu, the depth reveal on scroll,
 * Copy buttons, and Vancouver time.
 *
 * The rest of the motion is CSS (style.css §6): the glass condenses in on arrival, cards lift
 * under the pointer, and the page sinks and the next one rises between pages (view transitions).
 */
(() => {
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* ── Navbar: clear at the top, glass once the page slides under it ── */
  const nav = document.getElementById('nav');
  if (nav) {
    // a scroll the reader makes gathers the bar slowly; a jump (the browser putting the page back where
    // it was on reload or Back, the End key) puts it straight where it belongs
    let lastY = scrollY;
    const onScroll = () => {
      const on = scrollY > 8;
      if (on !== nav.classList.contains('scrolled')) {
        const jump = Math.abs(scrollY - lastY) > 300;
        if (jump) nav.classList.add('snap');
        nav.classList.toggle('scrolled', on);
        if (jump) { nav.offsetWidth; requestAnimationFrame(() => nav.classList.remove('snap')); }
      }
      lastY = scrollY;
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── The glass capsule: at rest CSS draws it under the current link; while the pointer is over
     the links a twin takes over from that spot and follows it, then slides home and hands back ── */
  const links = document.querySelector('.nav-links');
  if (links) {
    const ind = links.querySelector('.nav-ind');
    const cur = links.querySelector('a.on');
    let home;
    const put = (a, slide) => {
      ind.style.transition = slide ? '' : 'none';
      ind.style.width = (a ? a.offsetWidth : 0) + 'px';
      ind.style.transform = `translateX(${a ? a.offsetLeft : 0}px)`;
    };
    const go = a => {
      clearTimeout(home);
      if (!links.classList.contains('live')) { put(cur, false); ind.offsetWidth; links.classList.add('live'); }
      put(a, true);
    };
    const back = () => {
      if (!links.classList.contains('live')) return;
      if (!cur) { links.classList.remove('live'); return; }
      put(cur, true);
      home = setTimeout(() => links.classList.remove('live'), 500);
    };
    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('pointerenter', () => go(a));
      a.addEventListener('focus', () => go(a));
    });
    links.addEventListener('pointerleave', back);
    links.addEventListener('focusout', e => { if (!links.contains(e.relatedTarget)) back(); });
  }

  /* ── Phone menu: the screen frosts over ── */
  const burger = document.getElementById('burger');
  const veil = document.getElementById('veil');
  if (burger && veil) {
    veil.querySelectorAll('.pg').forEach((a, i) => (a.style.transitionDelay = (0.06 + i * 0.06) + 's'));
    const set = open => {
      document.body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
      root.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', () => set(!document.body.classList.contains('menu-open')));
    veil.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { set(false); burger.focus(); } });
    matchMedia('(min-width: 761px)').addEventListener('change', e => { if (e.matches) set(false); });
    // coming back to this page from the history: never left frosted over
    addEventListener('pageshow', () => set(false));
  }

  /* ── Scroll · depth: cards stand up from further away as they come into view ── */
  const reveal = el => {
    el.classList.add('seen');
    // once in, drop the reveal's transition so hovers answer at their own speed
    setTimeout(() => el.classList.add('done'), 2400);
  };
  window.revealIn = scope => {
    const els = [...(scope || document).querySelectorAll('[data-sc]:not(.seen)')];
    if (REDUCED || !('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('seen', 'done')); return; }
    const io = new IntersectionObserver(entries => {
      // the cards that arrive together come in one after another
      entries.filter(en => en.isIntersecting).forEach((en, j) => {
        en.target.style.setProperty('--j', j);
        reveal(en.target);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });   // once a good part of the card is on screen
    els.forEach(el => io.observe(el));
  };
  revealIn();

  /* ── Copy buttons ── */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-copy]');
    if (!b) return;
    e.preventDefault();
    const done = () => {
      const t = b.querySelector('span') || b;
      t.textContent = 'Copied'; b.classList.add('done');
      setTimeout(() => { t.textContent = 'Copy'; b.classList.remove('done'); }, 1600);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(done, () => {});
  });

  /* ── Vancouver time ── */
  const times = document.querySelectorAll('[data-time]');
  if (times.length) {
    const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Vancouver', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
    const tick = () => times.forEach(el => (el.textContent = ' · ' + fmt.format(new Date())));
    tick();
    setInterval(tick, 20000);
  }
})();

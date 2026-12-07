#!/usr/bin/env node
/*
  tools/build.mjs — keeps the parts that repeat across the static pages in sync, each from one source.

    node tools/build.mjs           rewrite the generated blocks in place
    node tools/build.mjs --check   change nothing; exit 1 if any page is out of date

  A generated block sits between <!-- build:NAME … --> and <!-- /build:NAME --> in a page.
  Edit the source, never the block:
    nav    ← _partials/nav.html            (every page; links prefixed per folder, current section marked)
                                           — a new page goes into PAGES below (works/*.html are picked up)
    works, works-count            ← WORKS in assets/js/data.js   (the list of works and its count in works.html)
    work-head, work-next          ← WORKS in assets/js/data.js   (each works/ page: cover, tag and title in the rail; the next work)

  The pages stay plain static HTML (no runtime includes), so they work without JS and
  locally as-is. The deploy workflow runs this too, so a forgotten local run can't ship stale pages.
*/
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const ROOT  = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const read  = f => readFileSync(join(ROOT, f), 'utf8');

/* ── Sources ── */
// data.js is a browser script (top-level consts); evaluate it and lift the arrays out
const data = {};
runInNewContext(`${read('assets/js/data.js')}\n;this.WORKS = WORKS;`, data);

// the partial minus its leading comment
const NAV = read('_partials/nav.html').replace(/^<!--[\s\S]*?-->\n/, '').replace(/\n+$/, '');

/* ── Pages: [file, path prefix to the site root, current section] ── */
const PAGES = [
  ['index.html',   '',  'home'],
  ['gallery.html', '',  'gallery'],
  ['works.html',   '',  'works'],
  ['notes.html',   '',  'notes'],
  ['contact.html', '',  'contact'],
  ['404.html',     '/', null],          // served at any missing path, so links are absolute
  ...readdirSync(join(ROOT, 'works')).filter(f => f.endsWith('.html')).sort()
    .map(f => [`works/${f}`, '../', 'works']),
];

/* ── Renderers ── */
function nav(root, current) {
  const out = NAV
    .replaceAll('{home}', root || './')
    .replaceAll('{root}', root)
    .replace(/\{active:(\w+)\}/g, (_, key) => (key === current ? ' class="on" aria-current="page"' : ''))
    .replace(/\{pg:(\w+)\}/g, (_, key) => (key === current ? 'pg on' : 'pg'));
  if (/\{[a-z:]+\}/.test(out)) throw new Error('nav: unknown placeholder in _partials/nav.html');
  return out;
}

// Works, newest first
const WORKS = (() => {
  for (const w of data.WORKS)
    for (const k of ['title', 'tag', 'date', 'href', 'excerpt', 'cover'])
      if (!w[k]) throw new Error(`works: "${w.title || w.href}" has no ${k} in data.js`);
  return [...data.WORKS].sort((a, b) => b.date.localeCompare(a.date)).map(w => ({ ...w, year: w.date.slice(0, 4) }));
})();

// Covers for work with no photograph of its own: a gold form on a pool of light
// (painted with the gradients in _partials/nav.html)
const GLYPHS = {
  // Visual dark patterns: four bars, each pressed lower than the dashed height it should stand at
  bars: '<svg viewBox="0 0 320 200" aria-hidden="true"><ellipse cx="160" cy="96" rx="120" ry="80" fill="url(#glow)"/>' +
    '<ellipse cx="160" cy="164" rx="100" ry="9" fill="#7A5C31" opacity=".18"/>' +
    [[96, 62], [134, 48], [172, 36], [210, 24]].map(([x, h], i) =>
      `<rect x="${x - 14}" y="${160 - h}" width="28" height="${h}" rx="4" fill="url(#body)"/>` +
      `<rect x="${x - 14}" y="${160 - h}" width="28" height="5" rx="2.5" fill="#FFF3DA" opacity=".9"/>` +
      `<rect x="${x - 14}" y="${160 - h - 34 + i * 4}" width="28" height="${34 - i * 4}" rx="4" fill="none" stroke="#C9A96E" stroke-dasharray="3 4" opacity=".7"/>`).join('') +
    '</svg>',
  // Shadow Walker: a figure in low sun and the long shadow it throws
  shadow: '<svg viewBox="0 0 320 200" aria-hidden="true"><circle cx="92" cy="62" r="26" fill="url(#glow)"/><circle cx="92" cy="62" r="11" fill="#FFF3DA"/>' +
    '<polygon points="168,150 186,150 300,176 222,176" fill="url(#shade)"/>' +
    '<rect x="166" y="92" width="22" height="58" rx="5" fill="url(#body)"/><circle cx="177" cy="80" r="10" fill="url(#lit)"/>' +
    '<rect x="166" y="92" width="22" height="5" rx="2.5" fill="#FFF3DA" opacity=".85"/>' +
    '<ellipse cx="177" cy="151" rx="30" ry="4" fill="#7A5C31" opacity=".2"/></svg>',
};
function cover(w, root, eager = false) {
  if (w.cover.startsWith('glyph:')) {
    const g = GLYPHS[w.cover.slice(6)];
    if (!g) throw new Error(`works: "${w.title}" asks for an unknown cover ${w.cover}`);
    return `<div class="cov">${g}</div>`;
  }
  return `<div class="cov"><img src="${root}${w.cover}" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" /></div>`;
}
const meta = w => `<span class="k"><b>${w.tag}</b> · ${w.year}</span>`;

// works.html: the newest as a feature, the rest as a list
function works() {
  const [f, ...rest] = WORKS;
  const big = f.stats ? `\n            <dl class="big">${f.stats.map(([v, k]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : '';
  return `        <a class="feat glass lift" data-sc href="${f.href}">
          ${cover(f, '', true)}
          <div class="in">
            ${meta(f)}
            <h2>${f.title}</h2>
            <p>${f.excerpt}</p>${big}
          </div>
        </a>
        <div class="rest">
${rest.map(w => `          <a class="nudge" data-sc href="${w.href}">${cover(w, '')}<div>${meta(w)}<h3>${w.title}</h3><p>${w.excerpt}</p></div><span class="go" aria-hidden="true">→</span></a>`).join('\n')}
        </div>`;
}

function worksCount() {
  return `        <p>${WORKS.length} works, ${WORKS.at(-1).year} – ${WORKS[0].year}. Research, design, and photography.</p>`;
}

const workFor = page => {
  const w = WORKS.find(f => f.href === page);
  if (!w) throw new Error(`${page} has no entry in WORKS (assets/js/data.js)`);
  return w;
};
// works/*.html: the top of the glass rail (way back, cover, tag, title); the figures under it are the page's own
function workHead(page) {
  const w = workFor(page);
  return `          <a class="back" href="../works.html">← Works</a>
          ${cover(w, '../', true)}
          ${meta(w)}
          <h1 class="disp">${w.title}</h1>`;
}
// The next work is the next one back in time; after the oldest, round to the newest
function workNext(page) {
  const i = WORKS.indexOf(workFor(page)), n = WORKS[(i + 1) % WORKS.length];
  return `          <a class="nextw glass lift" href="${n.href.replace(/^works\//, '')}"><div><span class="k">Next ▸ <b>${n.tag}</b> · ${n.year}</span><h3><span class="seam">${n.title}</span></h3></div>${cover(n, '../')}</a>`;
}

/* ── Replace the blocks ── */
function fill(html, name, content, file) {
  // the name must end at a space or the comment's end, so "works" never matches "works-count"
  const re = new RegExp(`(<!-- build:${name}(?=[ \\t]|-->)[^>]*-->)[\\s\\S]*?([ \\t]*<!-- /build:${name} -->)`);
  if (!re.test(html)) throw new Error(`${file}: no <!-- build:${name} --> … <!-- /build:${name} --> markers`);
  return html.replace(re, (_, open, close) => `${open}\n${content}\n${close}`);
}

// A page with a navbar that isn't listed above would silently keep a stale copy — refuse instead
const listed = new Set(PAGES.map(([f]) => f));
const htmlFiles = [...readdirSync(ROOT).filter(f => f.endsWith('.html')),
                   ...readdirSync(join(ROOT, 'works')).filter(f => f.endsWith('.html')).map(f => `works/${f}`)];
for (const f of htmlFiles)
  if (!listed.has(f) && read(f).includes('class="nav"'))
    throw new Error(`${f} has a navbar but isn't in PAGES in tools/build.mjs`);

// Render everything first, write only if every page succeeded — never leave the site half-updated
const changed = PAGES.map(([file, root, current]) => {
  const before = read(file);
  let after = fill(before, 'nav', nav(root, current), file);
  if (file === 'works.html') after = fill(fill(after, 'works', works(), file), 'works-count', worksCount(), file);
  if (file.startsWith('works/')) after = fill(fill(after, 'work-head', workHead(file), file), 'work-next', workNext(file), file);
  return [file, before, after];
}).filter(([, before, after]) => after !== before);

if (CHECK) {
  changed.forEach(([file]) => console.log(`out of date: ${file}`));
  if (changed.length) { console.error(`\n${changed.length} page(s) out of date — run: node tools/build.mjs`); process.exit(1); }
} else {
  changed.forEach(([file, , after]) => { writeFileSync(join(ROOT, file), after); console.log(`updated: ${file}`); });
}
if (!changed.length) console.log(`all ${PAGES.length} pages up to date`);

/**
 * data.js — single source of truth for haoranxu.org
 *
 * To add a new Work:  push an entry to WORKS (newest first), then run
 *                     `node tools/build.mjs` — it writes the card into works.html
 * To add a new Note:  push an entry to POSTS — timeline, cards,
 *                     and home preview all update automatically.
 *
 * WORKS fields:
 *   title   Display title
 *   tag     Category label  e.g. "Design · Web"
 *   date    ISO date for sorting  e.g. "2025-03-01"
 *   href    Path from site root   e.g. "works/algorithm-mirror.html"
 *   excerpt One or two sentences for the card on works.html (plain text)
 *   stats   Optional key figures shown under the excerpt: [[value, label], …] — only
 *           figures stated on the work's own page
 *   cover   What the work's cover shows: an image path from the site root, or 'glyph:NAME' for one of
 *           the gold forms drawn in tools/build.mjs (GLYPHS) — for work with no photograph of its own
 *
 * POSTS fields:
 *   id      Anchor id used on notes.html  e.g. "post-1"
 *   file    Path to .md file from root    e.g. "posts/post1.md"
 *   title   Display title
 *   date    ISO date  e.g. "2025-07-06"
 *   tags    Tag string shown in meta row
 */

// ISO 'YYYY-MM-DD' → Date at local midnight. new Date('2026-03-29') is UTC midnight,
// which renders as Mar 28 anywhere west of UTC (e.g. Vancouver).
function localDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// 'YYYY-MM-DD' → 'Mar 29 2026' — the one date format used across the site
function formatDate(iso) {
  const d = localDate(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' ' + d.getFullYear();
}

const WORKS = [
  {
    title: 'Visual Dark Patterns &amp; AI Decision-Making',
    tag:   'Research · LLM',
    date:  '2026-01-01',
    href:  'works/dark-patterns.html',
    cover: 'glyph:bars',
    stats: [['5', 'models'], ['4,800', 'API calls'], ['4,619', 'valid observations'], ['8', 'products']],
    excerpt: 'An ongoing study of whether the visual design of a shopping page can change how AI models judge a product, even when the prices and facts stay the same.',
  },
  {
    title: 'Information Bubbles',
    tag:   'Design · Web',
    date:  '2025-01-01',
    href:  'works/algorithm-mirror.html',
    cover: 'assets/images/bubbles/proj1.webp',
    excerpt: 'An interactive prototype of a social media feed with its own recommendation algorithm. As you scroll, you watch your own clicks change what it shows you, and at the end it tells you who it thinks you are.',
  },
  {
    title: 'WYEF · Shadow Walker',
    tag:   'Business · Design',
    date:  '2024-01-01',
    href:  'works/wyef-shadow-walker.html',
    cover: 'glyph:shadow',
    stats: [['Best Narrative', 'award'], ['Bronze', 'global finish'], ['Top 20', 'of 76 teams']],
    excerpt: 'A business plan for a stealth adventure game, made for an international competition on a very tight deadline. I was responsible for the visual concept and the pitch video.',
  },
  {
    title: "A Winter's Light",
    tag:   'Photography',
    date:  '2023-01-01',
    href:  'works/kexue-island.html',
    cover: 'assets/images/kexue/kexue02.webp',
    excerpt: 'Low winter light over a still lake and bare trees in Hefei, December 2023. It was the first time I went somewhere just to take photographs.',
  },
];

const POSTS = [
  {
    id:    'post-1',
    file:  'posts/why-i-started-designing.md',
    title: 'Why I Started Designing My Own Website',
    date:  '2026-03-29',
    tags:  'Design · Personal Reflection · Web Development',
  },
  {
    id:    'post-2',
    file:  'posts/detroit-become-human.md',
    title: 'The People We Think We Know',
    date:  '2026-01-14',
    tags:  'Gaming · Reflection',
  },
  {
    id:    'post-3',
    file:  'posts/bridge-builder.md',
    title: 'What a Resume Taught Me About Myself',
    date:  '2025-09-22',
    tags:  'Personal Reflection · Writing',
  },
  {
    id:    'post-4',
    file:  'posts/photography-invitation.md',
    title: 'An Invitation',
    date:  '2025-07-08',
    tags:  'Photography · Personal Reflection',
  },
  {
    id:    'post-5',
    file:  'posts/country-music-storytelling.md',
    title: 'One Song, One Story',
    date:  '2025-04-17',
    tags:  'Music · Personal Reflection',
  },
  {
    id:    'post-6',
    file:  'posts/what-if-ai-era.md',
    title: 'The Weight of a Decision',
    date:  '2024-11-03',
    tags:  'Technology · Reflection',
  },
];

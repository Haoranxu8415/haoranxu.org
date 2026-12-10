# haoranxu.org

Personal portfolio of Haoran Xu — first-year BCom at UBC Sauder (BUCS), building at the intersection of business, design, and technology.

**Live site:** [haoranxu.org](https://haoranxu.org)

---

## Design System

Light: paper, glass, gold light. Paper ground (#FBFAF7 → #ECE6DA), ink text, frosted glass panels, and gold used as light — pools of light behind the hero and under the three doors, the kit as solid gold blocks. One typeface, Inter Tight (a second word set lighter, in bronze). Tokens are CSS custom properties in `assets/css/style.css` §1.

Gold lines, each by what it does: a link on its own (`.seam`) has a faint full-width hairline, and the gold runs over it on hover; a link inside writing is bronze, and a line draws in on hover; a hairline that divides (`--rule` + `--cut`) is one strength, with a white line under it so it reads as cut into glass; a short marker (the end of a note, the shelf track) is a thread of light fading at both ends.

Controls are one family (`.ctl`): a circle, capsule or card in three sizes (`s` 36, `m` 44, `l` 56 px), one glass, line icons (`.ico`, 1.6 stroke). Hover lifts it (arrows move their own way instead), a press scales it to .95, and the selected one is lifted and lit, its label in bronze.

Motion (style.css §6, all off under `prefers-reduced-motion`): on arrival the glass condenses in, then what is on it (`data-in`, pure CSS); cards stand up from further away as they scroll into view (`data-sc`, main.js); glass lifts under the pointer (`.lift`, hover devices only); between pages the old page sinks and the new one rises (cross-document view transitions, in browsers that support them).

## Tech Stack

- Vanilla HTML / CSS / JavaScript — no frameworks, no runtime dependencies
- Node 18+ — only for `tools/build.mjs` (no packages to install)
- [marked.js](https://marked.js.org) — Markdown rendering for Notes
- Font Awesome brand icons — inlined as small SVGs on the contact page (CC BY 4.0)
- Inter Tight (variable) — self-hosted in `assets/fonts/` (SIL OFL 1.1)
- GitHub Pages — hosting
- Cloudflare — CDN and DNS

## Project Structure

```
index.html              Home (served at /)
gallery.html            Photography: the series as glass covers on a shelf that slides; a viewer with swipe (#photoN opens one)
works.html              Works: the newest as a feature, the rest as a list
notes.html              Writing: an index; a note rises as a glass sheet (#post-N opens one), "← Later" / "Earlier →" at its foot
contact.html            Contact and social links
404.html                Not-found page (absolute links — served at any path); sends old /home.html links to /
sitemap.xml, robots.txt Search engines: page list; robots keeps /posts/ (note bodies) out of search

works/                  Individual work detail pages
posts/                  Markdown files for Notes articles
tools/build.mjs         Writes the generated blocks into the pages (see Build)
_partials/nav.html      The navbar + phone menu + the kit's gold gradients, once — copied into every page by the build

assets/
  css/style.css         All styles — labelled sections (§0 font, §6 motion)
  fonts/                Inter Tight variable woff2 (latin, latin-ext) + OFL licence
  js/data.js            Single source of truth: WORKS + POSTS arrays
  js/main.js            Every page: navbar glass + capsule, phone menu, scroll reveal, Copy, Vancouver time
  js/home.js            Home: the kit around the print, latest line, three doors, pointer depth, the Scroll capsule
  js/gallery.js         Gallery: the shelf of covers (filter, arrows, track), viewer (arrows, keys, swipe), #photoN
  js/notes.js           Notes: index, glass sheet (pull down to close on a phone), #post-N
  images/
    favicon.svg, icon*.png  Site icon "Hx" (letters as outlines); favicon.ico is at the root
    gallery/            Originals (archive) + thumbs/ (720w) + large/ (2400) + mini/ (320w, covers and home)
    kexue/              Photos for A Winter's Light work page
    bubbles/            Screenshots for Information Bubbles work page
```

## Local Preview

Serve the folder (pages use root-relative paths, so opening the files directly won't work):

```
python3 -m http.server 8000      # then open http://localhost:8000
```

## Content Maintenance

### Add a Note

1. Create a `.md` file in `posts/` — plain prose, no frontmatter required.
2. Add one entry to the `POSTS` array in `assets/js/data.js`:
   ```js
   {
     id:    'post-7',           // unique, used as anchor on notes.html
     file:  'posts/your-file.md',
     title: 'Your Title',
     date:  '2026-05-01',       // ISO format, used for sorting
     tags:  'Tag One · Tag Two',
   }
   ```
3. The index, the count, and the home "Lately writing" line all update automatically.
   Note bodies are kept out of search on purpose (`robots.txt` disallows `/posts/`).

### Add a Work

1. Create a detail page in `works/` — copy an existing file as template.
2. Add one entry to the `WORKS` array in `assets/js/data.js`:
   ```js
   {
     title:   'Your Work Title',
     tag:     'Category · Label',
     date:    '2026-01-01',       // sorts the list; the card shows the year
     href:    'works/your-page.html',
     excerpt: 'One or two sentences for the card.',
     stats:   [['5', 'models'], ['4,800', 'API calls']],   // optional — only figures stated on the work's page
     cover:   'assets/images/…webp',   // or 'glyph:NAME' — a gold form from GLYPHS in tools/build.mjs
   }
   ```
3. Keep the `<!-- build:work-head -->` and `<!-- build:work-next -->` markers in the new page (the copied template has them); the figures in the rail (`<dl>` under the work-head block) are the page's own. Run `node tools/build.mjs` — it writes the work into `works.html` (the newest becomes the feature) and fills each work page's rail top (cover, tag, title) and its "Next ▸" card. (The deploy runs it too, but run it locally to preview.)
4. Add the page to `sitemap.xml`.
5. The newest work (by `date`) becomes the home "Now researching" line automatically.

### Add a Gallery Photo

1. Keep the original in `assets/images/gallery/` (archive only — never loaded by the site, and left out of the published site by the deploy, since originals carry full EXIF incl. GPS).
2. Export WebP versions (EXIF rotation applied):
   - `thumbs/photoN.webp` — 720px wide, quality ~78 (gallery prints)
   - `large/photoN.webp` — 2400px long edge, quality ~82 (lightbox)
   - `mini/photoN.webp` — 320px wide, quality ~72 (covers, home)
3. Add a link to `#wall` in `gallery.html`, in series order (width/height = the thumb's pixel size; `data-s` = the series' index in `window.SERIES` at the foot of the page):
   ```html
   <a class="pf" id="photoN" href="assets/images/gallery/large/photoN.webp" data-n="N" data-s="1" data-ex="105mm · f/4 · 1/125 s · ISO 100" data-sc><img src="assets/images/gallery/thumbs/photoN.webp" width="720" height="480" alt="Title" decoding="async" loading="lazy" /><span class="exif"><span>105mm</span><span>f/4</span><span>1/125 s</span><span>ISO 100</span></span></a>
   ```
   The EXIF values come from the original (`mdls photoN.JPG` on macOS); leave them out if it has none.
   Update the count on that series' cover and on the All cover. A new series is a new cover button plus an entry in `window.SERIES`.

### Home page

`index.html` holds the markup; everything that moves or is placed is in `assets/js/home.js`:

- **Latest line** — "Now researching" (newest `WORKS` entry) and "Lately writing" (newest `POSTS` entry) alternate every 3.2 s. Nothing to edit by hand.
- **Kit** — the `KIT` list: `name` (shown on hover), `vb` (the SVG viewBox) and `svg` (solid gold shapes painted with the gradients in `_partials/nav.html`). Where each piece sits: `DESK` and `PHONE` (`[kit index, left %, top %, width, tilt]`).
- **Three doors** — Gallery / Works / Notes cards, built from `data.js`; the gallery door's photos are `mini/` images listed in home.js.
- **Scroll capsule** — a small glass "Scroll ↓" in the bottom right of the first screen. A click glides to the doors and centres them under the navbar (on a phone the first door stops just under it). It goes after the first scroll, and is never shown where it would cover words.

### Navigation

The navbar lives once, in `_partials/nav.html`. Edit it there — a link, the one-line notes in the phone menu, the contact line at its foot — then run `node tools/build.mjs`; it copies it into every page with the right link prefix (`./`, `../` for `works/`, `/` for `404.html`) and marks the current section (`class="on"`; the glass capsule sits under it).

A new page needs the `<!-- build:nav -->` / `<!-- /build:nav -->` markers where the navbar goes (copy them from any page) and a line in `PAGES` in `tools/build.mjs`; pages in `works/` are picked up automatically. The build refuses to run if a page has a navbar but isn't listed, so none can be left behind.

## Build

The site is plain static HTML, but a few blocks repeat or mirror `data.js`. Each has one source;
`tools/build.mjs` (Node, no dependencies) writes it into the pages between `<!-- build:NAME -->` markers:

| Block | Source | Pages |
|---|---|---|
| `nav` | `_partials/nav.html` | every page |
| `works` | `WORKS` in `assets/js/data.js` | `works.html` |
| `work-head`, `work-next` | `WORKS` in `assets/js/data.js` | each page in `works/` |

```
node tools/build.mjs          # rewrite the blocks
node tools/build.mjs --check  # exit 1 if a page is out of date
```

Never edit inside the markers — the next build overwrites it. The build renders every page before writing any, so an error leaves nothing half-updated. The deploy workflow runs it before publishing.

## Deployment

Pushing to `main` triggers the GitHub Actions workflow (`.github/workflows/static.yml`), which deploys the site to GitHub Pages automatically. It publishes the site only — photo originals, `tools/`, `_partials/`, README and licence files stay in the repository but are not served.

The workflow stamps every CSS/JS reference in the HTML with the commit (`style.css?v=<sha>`), so browsers fetch fresh files after each deploy — keep plain `assets/css/…` / `assets/js/…` paths in the source. If a change still doesn't appear, purge the Cloudflare cache: **Dashboard → haoranxu.org → Caching → Configuration → Purge Cache**.

---

## License

Two licences, one for each kind of thing in this repository:

**Code** (HTML, CSS, JavaScript, the build script): [MIT License](LICENSE)

**Content** (photographs, writing in `posts/` and on the pages, images, design work): [CC BY-NC-SA 4.0](LICENSE-CC-BY-NC-SA-4.0) — attribution required, non-commercial, share-alike. The MIT licence does not cover any of it.

The self-hosted font and the inlined brand icons keep their own licences (see Tech Stack).

© 2026 Haoran Xu

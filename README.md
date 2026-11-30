# YEA Plus — institutional site

The public home of **YEA Plus**, an independent software studio. A static, multilingual
site built around a small app shelf, a studio narrative, and a deliberately restrained
visual system: warm paper, ink, signal orange, cobalt, editorial serif type.

The existing `callblocker/` sub-site is **not touched** by this project. It is linked from
the shelf, the hero and the footer exactly as it is.

---

## Stack

- Plain HTML, CSS and JavaScript. **No build step, no framework, no package manager.**
- Self-hosted fonts (Instrument Serif + Archivo) in `assets/fonts/`.
- Per-locale JavaScript dictionaries (`locales/*.js`) so the site also works from
  `file://` without fetch/CORS problems.
- One central app catalogue (`data/apps.js`) rendered into the carousel at runtime.
- Locale detection with manual override persisted in `localStorage` and mirrored in
  `?lang=` for shareable links.

## Preview locally

From the repository root:

```bash
python3 -m http.server 8080
# open http://localhost:8080/
```

You can also open `index.html` directly, but a local server is closer to production
(and is required if you later add anything that uses `fetch`).

---

## File map

```text
.
├── index.html                 Page structure, sections, meta tags, language pickers
├── assets/
│   ├── css/
│   │   ├── base.css           Reset, design tokens, type, header, footer, mobile menu
│   │   ├── sections.css       Hero, marquee, app carousel, studio, principles, contact
│   │   └── responsive.css     Breakpoints (1180 / 1080 / 980 / 900 / 860 / 720 / 540)
│   ├── js/
│   │   ├── i18n.js            Detection, dictionaries, translation + meta updates
│   │   └── main.js            Language picker, mobile dialog, carousel, scroll/reveal
│   ├── fonts/                 Self-hosted woff2 files (latin + latin-ext)
│   └── img/                   Favicon, app icons, Open Graph image + its HTML source
├── data/
│   └── apps.js                The app catalogue — the only file to edit for a new app
├── locales/
│   ├── en.js                  English copy (source of truth for keys)
│   ├── pt.js                  Portuguese copy
│   └── es.js                  Spanish copy
├── callblocker/               Existing CallBlocker sub-site (leave as is)
├── site.webmanifest           PWA metadata and icons
├── robots.txt
└── sitemap.xml
```

### Extension points

- **New app:** `data/apps.js` only. The carousel, dots, counter, arrows and the
  “open slot” note card adapt automatically.
- **New language:** a new `locales/<code>.js` plus the registration points listed
  below.
- **New section:** add the markup to `index.html`, style it in `sections.css`
  (and a breakpoint in `responsive.css`), and add its copy to every locale file.
- **Copy changes:** edit the locale dictionaries, never the rendered HTML strings
  (the English text in `index.html` is the no-JS fallback and should stay in sync).

---

## Add a new app

Open `data/apps.js` and append an object to `window.YEA_APPS`:

```js
{
  slug: "newapp",                       // unique, URL-safe id
  name: "YEA+ New App",                 // brand name (usually the same in every locale)
  icon: "newapp/assets/img/icon.svg",   // square image, relative to the site root
  link: "newapp/",                      // relative page; absolute http(s) opens a new tab
  platforms: ["Android 12+"],           // short labels shown as chips
  status: "available",                  // "available" | "beta" | "soon"
  tags: ["apps.tag.free", "apps.tag.onDevice"], // i18n keys, not literal text
  accent: "#c8f55b",                    // optional icon-frame accent
  tagline: {
    en: "One clear line.",
    pt: "Uma linha clara.",
    es: "Una línea clara."
  },
  description: {
    en: "What it does, for whom, and why it is worth the space.",
    pt: "O que faz, para quem, e por que merece o espaço.",
    es: "Qué hace, para quién, y por qué merece el espacio."
  }
}
```

Rules of the shelf:

1. **Real apps only.** The site must never present a fictional product. The extra
   “open slot” card is explicitly a studio note, not an app.
2. `slug` must be unique. `link` and `icon` are relative to the site root.
3. `tagline` and `description` are localized objects; English is the fallback when a
   translation is missing.
4. `tags` must reference keys that exist in `locales/*.js` (see `apps.tag.*`). If you
   need a new chip, add the key to all three locale files.
5. `status` drives the label through `apps.status.available`, `apps.status.beta` or
   `apps.status.soon`.
6. The carousel always appends one non-app “open slot” note card after the real apps.
   With one app you get two slides; with five apps you get six. Nothing else changes.

The hero’s small app card and the “01 app in the wild” stat are editorial content, not
generated from the catalogue. Update them by hand when the shelf changes meaningfully.

---

## Add or edit copy

Every user-facing string lives in `locales/<code>.js` (except app copy, which lives in
`data/apps.js`). The English file is the key reference: all locales should contain the
same keys. Missing keys fall back to English at runtime.

In `index.html`, elements opt into translation with:

| Attribute | Effect |
| --- | --- |
| `data-i18n="key"` | Replaces `textContent` |
| `data-i18n-html="key"` | Replaces `innerHTML` (trusted locale strings only, used for `<em>`/`<br>`) |
| `data-i18n-attr="aria-label:key;title:key"` | Replaces one or more attributes |
| `data-i18n-placeholder="key"` | Replaces `placeholder` |

The translation pass runs on load and whenever the locale changes. Elements added later
(like carousel cards) are rendered with the current locale by `main.js`.

---

## Add a new language

Example: adding French (`fr`).

1. **Copy the dictionary.** Duplicate `locales/en.js` to `locales/fr.js` and translate
   the values. Keep the keys unchanged.
2. **Register the locale** in `assets/js/i18n.js`:
   - add `"fr"` to `SUPPORTED`;
   - add `fr: "fr"` to `HTML_LANG` (use a regional tag such as `fr-FR` if you prefer);
   - add `fr: "FR"` to `SHORT_CODE`.
3. **Add the picker options** in `index.html`:
   - one `<li role="option" data-lang="fr">` in the header list;
   - one `<button data-lang="fr">FR</button>` in the mobile menu.
4. **Update detection.** The inline pre-paint script in `<head>` has an explicit
   `pt` / `es` / `en` chain; add the new prefix there. `i18n.js` has the same chain in
   `detectLocale()`.
5. **Add SEO alternates.** Add a `<link rel="alternate" hreflang="fr" …>` in
   `index.html` and a matching `<xhtml:link>` in `sitemap.xml`.
6. **Optional:** add the locale to `og:locale:alternate` and translate the manifest
   description.

The language button, mobile buttons, `aria-selected`, `<html lang>`, page title, meta
description, canonical URL and Open Graph URL all update automatically.

### How the locale is chosen

1. `?lang=pt` / `?lang=es` in the URL (shareable, wins over everything);
2. `localStorage["yeaplus-locale"]` (a previous manual choice);
3. `navigator.languages` (first `pt*`, `es*` or `en*` match);
4. English.

Manual selection writes `localStorage` and calls `history.replaceState` so the URL
matches. Choosing English removes `?lang`. The engine dispatches a
`yeaplus:locale` event on `window`; the carousel listens to it to re-render its cards.

---

## App carousel

Markup hooks in `index.html`:

```text
[data-carousel]     wrapper
#appsViewport       horizontal scroll area, scroll-snap, keyboard focusable
#appsTrack          cards are rendered here
#appsDots           one button per slide
#appsProgress       scroll progress bar
#appsCurrent/#appsTotal
#appsPrev/#appsNext
#appsStatus         visually hidden live region for announcements
```

Behaviour:

- Native horizontal scrolling with `scroll-snap-type: x mandatory`; works with touch,
  trackpad, mouse drag, arrow keys, `Home`/`End`, dots and arrows.
- The last slide settles at the end of the scroll range, so on wide screens the final
  card aligns to the right and the previous card peeks in on the left. Intermediate
  slides align to the start.
- Dots, counter, progress and disabled arrow states update from the actual scroll
  position, so they stay correct if the user swipes instead of clicking.
- With one real app the carousel has two slides (the app + the studio note). With zero
  apps it has one note slide and hides the HUD.
- The HUD and hint are hidden at very small widths (dots) and when JavaScript is off
  (the `<noscript>` link goes straight to CallBlocker).

To change the card layout, edit `.app-card` in `assets/css/sections.css`; the renderer
in `main.js` only supplies the content and the `--app-accent` custom property.

---

## Design system

Tokens live at the top of `assets/css/base.css`:

```css
--paper: #f2ece2;   --ink: #14110f;    --cream: #f6f0e6;
--flame: #ff4a1c;   --cobalt: #2438d8; --muted: #6b6259;
--font-display: "Instrument Serif", serif;
--font-sans: "Archivo", sans-serif;
```

Recurring motifs: the plus sign, orbit rings, numbered sections, hard offset shadows,
editorial rules, and a faint paper grain overlay. The `.theme-dark` class flips the
surface tokens for the apps shelf, the contact section and the footer; light cards
inside the dark shelf restore the light tokens locally.

Motion is limited to a marquee, slow orbit rotations, a scroll progress bar and a
one-shot reveal on scroll. Everything stops under `prefers-reduced-motion: reduce`.

---

## Accessibility notes

- Skip link, one `h1`, semantic landmarks and numbered section headings.
- The mobile menu is a native `<dialog>` opened with `showModal()` (focus trap and
  Escape handling come from the browser) and restores focus on close.
- The language picker is a listbox-style menu with arrow-key, Home/End, Enter/Space and
  Escape support; focus returns to the trigger after a choice.
- The carousel viewport is focusable and responds to arrow keys; slide changes are
  announced through `#appsStatus`.
- Colour pairings were chosen for readable contrast on paper and on the dark surfaces;
  the light app cards reset the dark-theme text tokens so secondary copy stays legible.
- Images that are decorative use empty `alt`; the app card art is `aria-hidden`.

---

## SEO and deployment

The canonical domain is assumed to be `https://yeaplus.github.io/`.

- `index.html` includes title/description, canonical, `hreflang` alternates for
  `en`/`pt`/`es`/`x-default`, Open Graph, Twitter card and `Organization` JSON-LD.
- `i18n.js` updates the title, description, OG/Twitter titles and descriptions,
  `og:locale`, canonical and `og:url` when the locale changes.
- `sitemap.xml` lists the home page (with language alternates), CallBlocker and its
  privacy page. `robots.txt` points to it.
- `assets/img/og.png` is a 1200 × 630 render. Its source is
  `assets/img/og-source.html`; regenerate with:

```bash
/opt/google/chrome/chrome --headless=new --no-sandbox --disable-gpu \
  --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 \
  --screenshot=assets/img/og.png assets/img/og-source.html
```

Deploy by pushing the repository root to GitHub Pages (or any static host). No build
command is needed. If the domain changes, update the canonical/OG URLs in
`index.html`, the absolute URLs in `i18n.js`, `sitemap.xml` and `robots.txt`.

---

## Contact

`yeapictures@gmail.com`

The address appears in `index.html` (mail links) and in `main.js` (the “open slot”
mailto). Change both if it ever moves.

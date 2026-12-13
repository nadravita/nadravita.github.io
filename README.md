# Website: Dr. Nadra Ideyani Vita Bangun, M.Si., CIQaR

A one-page personal academic website in plain HTML, CSS and JavaScript. There is no build step. Indonesian is the default language, and English is one click away.

```
index.html            the whole page (Indonesian text lives here)
css/style.css         all styling (colours are at the top, in :root)
js/i18n-en.js         English text
js/main.js            language toggle, mobile menu, scroll effects
assets/img/           web-sized photos, social preview image, favicon
```

The working folder on the owner's computer also holds files that are deliberately kept out of this repository (see `.gitignore`): the content to-do list, project notes and the original photos.

## Preview locally

- Simplest: double-click `index.html`. It works straight from disk.
- Or run a small local server from this folder and open http://localhost:8000:
  ```
  python -m http.server 8000
  ```

The heading font (Fraunces) loads from Google Fonts. Offline, the page falls back to Georgia.

## Edit the text in both languages

Every piece of translatable text has a key:

- **Indonesian** is written directly in `index.html`, on elements marked `data-i18n="key"`. Example:
  `<h2 data-i18n="about.title">Tentang</h2>`
- **English** for the same key is in `js/i18n-en.js`:
  `"about.title": "About",`

To change a sentence, edit it in both places. To add a new piece of text, give the element a new `data-i18n="..."` key in `index.html` and add the same key to `js/i18n-en.js`.

Attributes such as image `alt` text and the page description use `data-i18n-attr="alt:img.hero"` (attribute name, colon, key). Several can be listed, separated by `;`.

Text that stays the same in both languages (names, journal and book titles, ID numbers) is marked `data-no-i18n`.

The toggle remembers the visitor's choice in `localStorage` and updates `<html lang>`. A link can force a language with `?lang=en` or `?lang=id`.

To check translations, open the page, press F12 and run:
```js
Object.keys(siteI18n.ID).filter(k => !(k in siteI18n.EN))   // keys missing in English
```

## Swap a photo

1. Resize the new photo to at most about 1000 px tall and save it as a JPEG (quality around 80–85).
2. Put it in `assets/img/`. Either give it the same file name as the one it replaces (`nadra-hero.jpg`, `nadra-portrait.jpg`, `nadra-reading.jpg`, `nadra-with-book.jpg`), or change the `src` in `index.html`.
3. Update the `width` and `height` attributes on the `<img>` to the new pixel size.
4. Update the alt text in both languages. Indonesian goes in the `alt` attribute in `index.html`; English goes under `img.hero`, `img.portrait`, `img.reading` or `img.book` in `js/i18n-en.js`.

`og-image.jpg` (1200 × 630) is the preview shown when the link is shared on social media.

## Deploy

### GitHub Pages
This site is published from a repository named `<username>.github.io`, which GitHub serves at `https://<username>.github.io/`.
1. Commit and push changes to `main`.
2. GitHub Pages (**Settings → Pages**, *Deploy from a branch*, `main`, `/ (root)`) republishes the site within a minute or two.

### Netlify
1. Sign in at netlify.com and choose **Add new site → Deploy manually**.
2. Drag this folder onto the page. No build command or publish directory settings are needed.
3. Optionally connect a custom domain under **Domain settings**.

If the site moves to a new address, update the canonical link, `og:url`, `og:image`, `twitter:image` and the JSON-LD `url`/`image` in `index.html` to absolute URLs on the new address, so social previews keep working.

# GFit

Website of GFit, the strength and running coaching practice of Gad Fenesh (גד פנש). Live at [gfit.energy](https://gfit.energy/).

The site is in Hebrew (right to left). Static HTML, CSS and JavaScript, no build step.

## Layout

- `index.html`: the single page, with SEO meta tags and schema.org JSON-LD.
- `styles.css`, `script.js`: styling and behavior (hero video, coaching tabs, before/after carousel, trainee messages, contact form, GoatCounter event tracking).
- `images/`: the hero video in two cuts (`hero-wide.mp4` for wide screens, `hero-tall.mp4` for phones) with their still frames, photos, a grain texture, logo, social share image (`og.jpg`), client before/after photos with blurred faces (`ba-*.jpg`) and WhatsApp messages from clients (`chat-*.jpg`).
- `llms.txt`, `robots.txt`, `sitemap.xml`: files for search engines and AI crawlers.
- `CNAME`: the custom domain, `gfit.energy`.

The contact form posts to Web3Forms, which sends the message by email.

## Run locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy

Every push to `main` deploys the repo root to GitHub Pages through `.github/workflows/deploy.yml`.

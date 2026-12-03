# Brian Lang — Technical Software Architect

Single-page portfolio for **Brian Lang**, a Technical Software Architect based in the Kansas City area. The interface is an iOS 18 SpringBoard simulation with modal app sheets for the terminal profile, résumé, tech stack, career timeline, contact details, and settings.

**Live site:** https://flying-wedge.github.io/portfolio/

## Stack

- Static HTML5, CSS3, and vanilla ES6+ JavaScript
- No build step and no runtime dependencies
- Google Fonts (Inter and JetBrains Mono)
- Hosted on GitHub Pages

## Structure

```text
index.html              Main SpringBoard page and all modal sheets
assets/resume.html      Standalone printable résumé
assets/Brian_Lang_Resume.pdf  Generated PDF résumé
assets/Brian_Lang.vcf   Downloadable contact card
assets/og-card.jpg      1200x630 social preview image
style.css               iOS design system, layout, themes, print styles
script.js               Sheet routing, focus management, spotlight search
robots.txt              Crawler policy, including AI answer engines
sitemap.xml             Canonical URLs
llms.txt                Structured summary for AI search and answer engines
site.webmanifest        PWA metadata and icons
404.html                Custom not-found page
```

## Deep links

Any sheet can be linked directly:

- `/#terminal`
- `/#resume`
- `/#skills`
- `/#experience`
- `/#contact`
- `/#settings`

The browser back and forward buttons move between sheets.

## Local preview

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000/>.

Regenerate the PDF résumé after editing `assets/resume.html`:

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf=assets/Brian_Lang_Resume.pdf \
  http://localhost:8000/assets/resume.html
```

## Deploying

The site deploys from the `main` branch through GitHub Pages. Commit and push changes; Pages republishes automatically.

To use a custom domain, add a `CNAME` file containing the domain (for example `brianlang.dev`), configure the DNS records with GitHub, and update the canonical and Open Graph URLs in `index.html`, `assets/resume.html`, `robots.txt`, and `sitemap.xml`.

## SEO and AI search checklist

- [x] Unique title, meta description, canonical URL
- [x] Open Graph and Twitter large-image cards
- [x] JSON-LD `WebSite`, `ProfilePage`, and `Person` schema
- [x] `robots.txt` with AI crawler allowances and sitemap reference
- [x] `sitemap.xml` and `llms.txt`
- [x] Deep-linkable, crawlable content routes
- [x] Accessible dialogs, keyboard focus management, reduced-motion support
- [x] Real PDF résumé
- [ ] Custom domain with HTTPS
- [ ] Search Console and Bing Webmaster verification

## License

Personal portfolio content and images are © Brian Lang. All rights reserved.

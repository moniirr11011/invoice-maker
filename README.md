# Invoice & Estimate Maker

An Android app (also works as a web page) for making **invoices, estimates (quotes) and receipts** on a phone, turning them into **PDFs**, and sending them on **WhatsApp or email**.

It is for freelancers and small businesses anywhere in the world. Everything is stored on the phone itself: no server, no login, no ads.

**Money model:** free for 5 documents a month with 12 templates. **PRO** (Google Play: `premium_monthly`, `premium_yearly` with 7-day trial, or one-time `premium_lifetime`) unlocks 100+ templates, colours, fonts, backgrounds, unlimited documents, no "Made with" line and CSV export.

- App ID: `com.moniirr.invoicemaker`
- Web version: https://moniirr11011.github.io/invoice-maker/ (after GitHub Pages is switched on)
- Privacy policy: https://moniirr11011.github.io/invoice-maker/privacy.html
- Contact: monir.islam.monirul@gmail.com

## What's in the folder

| Path | What it is |
|---|---|
| `www/` | The app itself (HTML, CSS, JavaScript). `index.html` is the start page. |
| `www/js/core.js` | The money maths: totals, discounts, taxes, rounding, numbering, free-plan limit |
| `www/js/templates.js` + `www/css/templates.css` | The 105 invoice templates (layouts × decorations × colour palettes) |
| `www/js/pdf.js` | Turns the on-screen page into a PDF (free html2canvas + jsPDF libraries in `www/vendor/`) |
| `www/js/billing.js` | Google Play subscription (free `cordova-plugin-purchase`) |
| `www/js/app.js` | All the screens |
| `www/privacy.html` | Privacy policy page |
| `test/core.test.js` | Automatic checks of the maths. Run `npm test` |
| `assets/` | Icon and splash pictures. The build turns them into all Android sizes. |
| `store/` | Play Store text (`play-listing.md`), screenshots and feature graphic |
| `.github/workflows/android.yml` | Builds the signed `.aab` file for Google Play on GitHub |
| `.github/workflows/pages.yml` | Publishes the web version to GitHub Pages |

## How the Android file gets built (no computer setup needed)

Every time code is pushed to the `main` branch, GitHub Actions:
1. installs Capacitor and the plugins,
2. runs the maths tests,
3. creates the Android project and the icons,
4. builds a **signed AAB** using the 4 repository secrets
   `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`,
5. attaches the AAB to the run so you can download it (Actions tab > latest run > Artifacts).

If the secrets are missing, it still builds a file marked **TEST-ONLY**. Do not upload that one to Google Play.

The version number goes up by itself on every build (versionCode = build number).

## For a developer

```bash
npm install
npm test                      # maths checks
npx cap add android           # first time only (needs Node 24+)
npx capacitor-assets generate --android
npx cap sync android
npx cap open android          # opens Android Studio
```

To try the web version, open `www/index.html` through any local web server.

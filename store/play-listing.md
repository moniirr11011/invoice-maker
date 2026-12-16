# Google Play listing: Invoice & Estimate Maker

Copy each part into Play Console (**Grow > Store presence > Main store listing**).

---

## App name (max 30 characters)
```
Invoice Maker: Estimate & Bill
```
(30 characters. Shorter option: `Invoice & Estimate Maker`, 24 characters.)

## Short description (max 80 characters)
```
Create invoices, estimates & receipts. PDF in 60 seconds. Share on WhatsApp.
```

## Full description (max 4000 characters)
```
Make professional invoices, estimates and receipts on your phone in under a minute, choose from 100+ beautiful templates, and send the PDF to your client on WhatsApp or email. Works offline. No sign-up.

Built for freelancers, small businesses, contractors, designers, consultants, shop owners, tutors and side hustlers anywhere in the world.

★ 100+ PROFESSIONAL TEMPLATES
Simple, Classic, Professional, Colorful, Geometric and Creative designs. Change colours, fonts, font sizes and page backgrounds. Add your logo, signature and a PAID stamp. The PDF looks exactly like the preview.

★ FAST INVOICING
• Pick a client, add items, tap Share - done
• Saved clients and items, one tap to add
• Quantity, units (hours, days, pieces…), price
• Discount and tax per item, plus discount, tax (VAT, GST, sales tax) and shipping on the whole invoice
• Payment terms: due on receipt, Net 7 / 15 / 30 / 45 / 60 or a custom date
• Payment methods printed on the invoice (bank, PayPal, card, mobile wallet…)
• Draw your signature with your finger
• Attach photos (receipts, proof of work) as extra PDF pages
• 85+ currencies, with correct symbols

★ GET PAID FASTER
• Dashboard: Paid, Unpaid and Overdue at a glance
• Record full or part payments; balance due is calculated for you
• Filters: Unpaid, Partially paid, Overdue, Paid
• Turn an accepted estimate into an invoice in one tap
• Make a receipt from a paid invoice
• Send the PDF by WhatsApp, Gmail or any app, or a quick WhatsApp message with the balance

★ ALSO INSIDE
• English and Bangla (বাংলা) interface
• Expense tracking and profit in the business dashboard
• Product or service items with HSN/SAC codes
• Saved tax rates and your own payment terms
• Import clients from your phone contacts, Excel or vCard; export to Excel
• Round off totals, upload a signature photo, download or print the PDF directly

★ REPORTS
Invoiced, received, outstanding and overdue totals, a 6-month chart and your top clients. Export to Excel (CSV) for your accountant.

★ FREE vs PRO
FREE: 12 templates, logo, signature, attachments, payments tracking, up to 5 documents per month.
PRO: 100+ templates, Brand Match (reads your logo and colours from your own website), custom colours, fonts and backgrounds, unlimited documents, no "Made with" line on PDFs, Excel export.
Choose monthly, yearly (with a 7-day free trial) or a one-time lifetime purchase. Cancel any time in Google Play.

★ PRIVATE BY DESIGN
No account, no ads, no tracking. Your invoices, clients, logo and signature stay only on your phone. Use Backup to keep a copy.

Questions or ideas? Email monir.islam.monirul@gmail.com - we read every message.
```

## Category and tags
- **App category:** Business
- **Tags (pick up to 5 in Play Console):** Invoicing, Business tools, Productivity, Finance, Small business
- **Contact email:** monir.islam.monirul@gmail.com
- **Privacy policy URL:** `https://moniirr11011.github.io/invoice-maker/privacy.html` (works after the GitHub Pages workflow runs)

## Keywords to use naturally (Play has no keyword box, so these are already in the text)
invoice maker, invoice app, estimate maker, quote maker, receipt maker, billing app, invoice generator, PDF invoice, small business invoice, freelancer invoice, GST invoice, VAT invoice, bill maker, send invoice WhatsApp, offline invoice

## Graphics
- **App icon (512×512):** `www/icon-512.png`
- **Feature graphic (1024×500):** `store/feature-graphic.png`
- **Phone screenshots (1080×1920):** all 7 files in `store/screenshots/` (1-invoice-preview, 2-templates, 3-dashboard, 4-customize, 5-create-invoice, 6-reports, 7-pro)

---

## Subscriptions (Monetize > Products > Subscriptions)
Create these with the exact Product IDs (the app looks for them):

| Product ID | Where in Play Console | Type | Suggested price |
|---|---|---|---|
| `premium_monthly` | Monetize > Subscriptions | auto-renewing, 1 month | US$2.99 |
| `premium_yearly` | Monetize > Subscriptions | auto-renewing, 1 year, with a 7-day free trial offer | US$19.99 |
| `premium_lifetime` | Monetize > One-time products (in-app products) | one-time purchase | US$39.99 |

Let Google set local prices for other countries automatically.

### Discount offers (needed for the in-app "30% OFF / 50% OFF" promotions)
On the **premium_yearly** subscription, open its base plan and click **Add offer** twice:

| Offer ID (exact) | Eligibility | Phase | Price |
|---|---|---|---|
| `promo30` | Developer determined | 1 year, single payment | 30% below the yearly price |
| `promo50` | Developer determined | 1 year, single payment | 50% below the yearly price |

How the app uses them: free users always see a "30% OFF - New user offer" banner (offer `promo30`, 30% off the first year, no timer). When a free user opens the PRO screen and leaves without buying, the app shows a "Special discount" of 50% (`promo50`) with a real 24-hour countdown; when it ends, the 50% offer rests for 7 days and the 30% banner returns. After the first year the regular yearly price applies. If an offer is not set up in Play Console, the app does not show that promotion, so it never advertises a discount it cannot give.

**Reviewer access:** in Play Console > App content > Sign in details, reviewers are told to enter promo code `PLAYREVIEW2026` in Settings > General Settings to unlock PRO. This code is only for Google review; you can change it later in `www/js/app.js`.

---

## Data safety form (App content > Data safety)
- **Does your app collect or share any of the required user data types?** → **No**
  (Everything the user types is stored only on the device. The app has no server, no analytics and no ads. Payments are processed by Google Play, not by the app.)
- **Is all of the user data collected by your app encrypted in transit?** → Not applicable (no data collected)
- **Do you provide a way for users to request that their data is deleted?** → Not applicable. Users delete their data by clearing app data or uninstalling.
- Ads: **No, my app does not contain ads**

### Contacts permission (READ_CONTACTS)
The app asks for this only when the user taps "Import from contacts". Contacts are read on the device, shown for the user to tick, and only the ticked ones are copied into the app's local client list. Nothing is sent off the device, so the Data safety answer stays **No data collected**. If Play Console asks why the permission is needed, answer: "Lets the user pick existing phone contacts to add as invoice clients. Read-only, on-device, optional."

## Content rating questionnaire (App content > Content rating)
- **Category:** Utility, Productivity, Communication, or Other
- Violence: No · Sexual content: No · Language: No · Controlled substances: No · Gambling: No
- Users can interact or exchange content with other users: **No** (sharing a PDF through another app does not count)
- Shares user's location: **No**
- Allows users to buy digital goods: **Yes** (subscription)
- Expected result: **Everyone / PEGI 3**

## Target audience (App content > Target audience)
- Age groups: **18 and over** only. It is a business tool, and choosing only adults keeps the Families policy out of it.

## Other App content answers
- Government app: No · Financial features: **No** (it makes documents and does not move money) · Health: No
- News app: No · COVID-19 app: No
- Sign in details: **Yes, restricted (PRO)** - no login; reviewers use promo code `PLAYREVIEW2026` (already filled in)

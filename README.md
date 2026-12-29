# RasoiNaap (रसोईनाप)

**Live Demo:** https://x1ilee.github.io/rasoinaap/  
**Source Code:** https://github.com/x1ilee/rasoinaap

> **Stop over-ordering for shaadi, bhandara & pujas.**  
> Turn your guest count and Indian menu into an exact kirana, sabzi, dairy, LPG cylinder & disposable shopping list — with editable local ₹ mandi rates, a **Halwai Parcha Check**, Hindi + English toggle, WhatsApp sharing, and offline PWA support.

---

## Features
- **Event Ration Planner (`#plan`)**: Supports Shaadi, Bhandara/Langar, Griha Pravesh/Puja, Mundan, Birthday, and Hostel/Society parties. Smart portion balancing across multiple dishes, adult/kid portions, Pangat/Buffet/Dabba buffers, Winter/Summer/Monsoon adjustments, Oil/Ghee/Mix selector, and **Jain mode** (omits onion & garlic).
- **Halwai Parcha Check (`#check`)**: Compare your halwai or caterer's written quote against typical vegetarian kitchen norms. Flags high/low gaps with estimated ₹ difference and drafts a polite WhatsApp question.
- **Local Mandi ₹ Rates (`#rates`)**: Edit ₹/kg, ₹/L, ₹/piece, and ₹/cylinder rates for your town (includes clearly labelled Tier 2/3 and Metro sample starting presets).
- **Saved Events & DPDP Controls (`#saved`)**: Save, open, duplicate, delete events locally. Download a JSON backup or wipe all data in one tap.
- **Bilingual EN / हिं Toggle**: Simple everyday English and Hindi across the entire app, including Privacy & Terms drafts.
- **Indian Localisation**: `₹` with lakh/crore grouping (`₹1,24,500`), `IST` timezone, and `DD/MM/YYYY` dates.
- **WhatsApp Share, Copy & Print PDF**: Sends clean pre-filled text to WhatsApp (you choose who receives it) + dedicated A4 printable `@media print` kirana parcha.
- **Offline-First PWA**: Zero external dependencies or CDN fonts. Fast on budget Android phones over weak 4G and installs to the home screen.
- **No Signup, Zero Trackers**: All data stays strictly in your browser (`localStorage`).

## Demo Mode Disclosures
- **Sample Presets & Rates**: Clearly tagged `Sample / नमूना`. Replace with your local mandi rates and actual event counts.
- **Payments**: Pricing tiers (Free ₹0, Event Pass ₹99 one-time, Halwai/Committee Pro ₹199/mo) show **"UPI payments coming soon"**. ₹0 is collected.
- **Feedback / Waitlist Form**: Runs locally in **demo mode** (stored only in your browser `localStorage`, not sent to any backend server). Requires explicit DPDP consent checkbox.
- **Legal Pages**: Privacy Policy and Terms of Use are marked **DRAFT** (not legal advice).

## Tech Stack
- Plain semantic HTML5, handcrafted mobile-first CSS3 (`css/styles.css`), vanilla ES modules (`js/*.js`), Web App Manifest (`manifest.webmanifest`), Service Worker (`sw.js`).
- Zero build step, zero npm runtime dependencies, ₹0 hosting on GitHub Pages.

## Project Structure
```
rasoinaap/
├── index.html
├── manifest.webmanifest
├── sw.js
├── .nojekyll
├── css/styles.css
├── js/
│   ├── i18n.js       # EN + simple Hindi dictionary
│   ├── data.js       # Ingredients, dishes, sample presets & rates
│   ├── engine.js     # Calculation engine, Halwai Parcha Check, INR/IST formatters
│   ├── storage.js    # Safe localStorage wrapper, JSON export, DPDP wipe
│   └── app.js        # Hash-routed SPA UI & event handlers
├── icons/
│   ├── icon.svg
│   ├── icon-192.png
│   └── icon-512.png
├── DECISIONS.md      # Research shortlist (18 startups), scoring, Indian competitor audit
├── LAUNCH_KIT.md     # 30-day free launch plan, posts, WhatsApp msg, 30s reel script (EN + HI)
└── README.md
```

## Run Locally
Serve over HTTP (required for ES modules & Service Worker):
```bash
python -m http.server 8080
```
Then open `http://localhost:8080`.

## Research Inspiration
Inspired by the problem-solving models of **MyCater** (catering planning, verified on `trustmrr.com`) and **Construction Estimates / QuicklyEstimates** (fast estimation without spreadsheets, verified on `trustmrr.com`). Zero code, text, names, logos, or designs were copied.

## Disclaimer
RasoiNaap provides typical vegetarian planning estimates only. Always confirm final shopping quantities and cooking needs with your halwai or cook.

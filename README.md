# स्वामी रामानंद तीर्थ शासकीय औद्योगिक प्रशिक्षण संस्था, लोहारा (जि. धाराशिव)
### Swami Ramanand Teerth Government Industrial Training Institute, Lohara

- **ITI Code:** `GR27000640`
- **PIN Code:** `413608`
- **Official Email Helpdesk:** `iti.lohara@yahoo.in`
- **Tech Stack:** Pure HTML5, CSS3 (Flexbox/Grid + CSS Variables), Vanilla JavaScript (ES6+)
- **Compliance:** GIGW-aligned accessibility (Skip to Content, A-/A/A+, High Contrast theme, Screen Reader Access modal, keyboard navigation)
- **Languages:** Marathi (`मराठी` — Default) & English toggle persisted in `localStorage`

## Project Structure
- `index.html` — Home page (Hero slider, Notices ticker, Principal's Desk, COPA & Wireman trades, Quick Govt Portals)
- `about.html` — Institute history, Vision/Mission, and IMC Committee table
- `trades.html` — Detailed COPA & Wireman syllabus, lab highlights, career pathways
- `trainee-corner.html` — Tabbed hub (E-learning/Study Material, interactive CBT mini mock tests, Exam Timetables, MahaDBT Scholarship guide & checklist)
- `placement.html` — Alumni Registration & Industry/Recruiter Enquiry (Rojgar Melava) forms (`mailto:iti.lohara@yahoo.in` + optional Formspree endpoint)
- `statutory.html` — RTI, Anti-Ragging Committee (`1800-180-5522`), and Internal Complaints Committee (ICC)
- `gallery.html` — Filterable photo grid with accessible lightbox
- `contact.html` — Institute address, embedded Google Map, and Email Helpdesk card
- `admin.html` — Static GitHub Pages compatible Admin Panel (default demo PIN: `iti2026` — change `ADMIN_PIN` in `js/admin.js`)
- `data/site-data.json` — Central content store (notices, timetables, study material, gallery, Principal message, IMC, statutory tables)
- `js/default-data.js` — Local fallback copy of `site-data.json` for `file://` preview
- `js/translations.js` — Marathi / English dictionary
- `js/main.js` — Core shared UI & accessibility logic
- `js/admin.js` — Admin Panel CRUD & JSON export/import logic
- `css/style.css` — Complete design system & high-contrast theme
- `assets/` — Optimized campus photographs and official logos

## Publishing Updates from Admin Panel (GitHub Pages)
1. Open `admin.html` and unlock with the staff PIN.
2. Add/edit notices, timetables, study material PDFs, gallery photos, Principal's message, IMC members, or statutory tables.
3. Click **Download Updated site-data.json**.
4. Replace `data/site-data.json` in your GitHub repository and commit to `main`.
5. GitHub Pages updates automatically within 1–2 minutes.

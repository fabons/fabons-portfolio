# PRD — Fabons Portfolio

## Original problem statement
"aku cuma mau buat web profil dan porto karna aku seorang desain grafis jadi pengen nya masukin karya dan ada beberapa web market place"

User choices: admin panel with password to upload/manage works; marketplaces Behance, Dribbble, Fiverr, Creative Market; dark & bold style; Fabons — Graphic design and Typeface Designer, khalifabdil9@gmail.com, WA 08990118700, IG fab.ons.

## Architecture
- FastAPI + MongoDB (works, marketplaces, users, files, login_attempts)
- JWT admin auth (single seeded admin, bcrypt, brute-force lockout)
- Emergent object storage for image uploads, served via /api/files/{path}
- React + framer-motion + lenis; Syne / Plus Jakarta Sans / JetBrains Mono; flame #FF3E00 on #0A0A0B

## Personas
- Clients / creative directors browsing work
- Fabons (admin) managing portfolio

## Core requirements
- Profile, portfolio gallery with filters + detail modal, marketplace links, contact
- Admin: login, add/edit/delete works with image upload, edit marketplace URLs

## Implemented (2026-12-10)
- Kinetic hero (masked line reveal, 3D tilt featured card, scroll parallax), slow marquee, bento works grid, detail modal, About, interactive Type Lab, marketplace list, contact + WIB clock footer, SVG logo/favicon
- Admin /admin: login, CRUD works (soft delete), image upload, marketplace link editor
- 6 sample works seeded (Unsplash placeholders) — to be replaced by owner

## Update (2026-12-10)
- Replaced placeholder logo with owner's lime logo (/logo-mark.png, transparent; favicon.png); accent color changed from orange to logo lime #BBFF00 site-wide

## Update (2026-12-10, language)
- All site + admin copy, backend messages, sample work and marketplace text switched to English

## Update (2026-12-10, fonts)
- Imported 7 typefaces from owner's zip (Kafeblock, Rimbania, Tectonox, Valerha Serif, Wizzer, Baskervia Serif, Heartbell): cover = preview 01, rest stored in new `gallery` field and shown in the work modal
- Admin form supports multi-upload/remove of previews; cards show full cover (contain + blurred fill)
- Sample typeface placeholders (Vanguard Display, Buchdruck Specimen) soft-deleted; import script at /app/scripts/import_fonts.py

## Update (2026-12-10, MyFonts)
- Buy buttons in work modal (top + after previews) linking to each font's MyFonts collection page; titles aligned to MyFonts names (KafeBlok, Hearthbell). Wizzer has no MyFonts page (no button). Bulanara & Fabs exist on MyFonts but have no previews yet
- Type Lab now uses owner's webfonts (KafeBlok Bold, Rimbania Black, Wizzer Display, Baskervia Serif Bold, Hearthbell Bold) stored in object storage, listed by GET /api/fonts, loaded via FontFace; import script /app/scripts/import_webfonts.py- Removed (soft-deleted) the 4 remaining sample works (Atelier Identity, Letterform Riot, Mono Box, Grid Editorial); Works now shows only the 7 typefaces- Type Lab "Get {font} on MyFonts" button for the selected font (link stored on fonts collection; hidden for Wizzer Display)- Marketplaces now: Dribbble (fabfons), Behance (khalifabdil), GraphicRiver, Gumroad, MyFonts; Fiverr & Creative Market hidden (hidden flag)
- Starting prices (MyFonts snapshot 2026-12-10, editable in admin `price` field) on work cards, modal and Type Lab button- Hero featured card rotates every 4s between works marked featured (Rimbania, Valerha Serif, Wizzer, Hearthbell), pauses on hover, dots to jump
- `discount` field (admin-editable) shown as red label on cards/modal; Rimbania = 30% OFF
- GitHub repo fabons/fabons-portfolio updated (2nd commit, .env files excluded)- Added Bulanara (10 previews, $17.50, 30% OFF) and Fabs (11 previews, $6.30, 30% OFF) from MyFonts pages (images saved to object storage; script /app/scripts/import_myfonts.py)

## Backlog
- P1: Real profile photo upload in About; drag-to-reorder works
- P2: Contact form to email (Resend); multiple images per project; SEO/OG images

## Next tasks
- Owner fills marketplace usernames/URLs and replaces sample works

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

## Backlog
- P1: Real profile photo upload in About; drag-to-reorder works
- P2: Contact form to email (Resend); multiple images per project; SEO/OG images

## Next tasks
- Owner fills marketplace usernames/URLs and replaces sample works

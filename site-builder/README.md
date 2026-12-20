# Plinth, a paid website builder (concept demo)

Local businesses pick a template made for their trade, edit it right on the page, and pay to publish.

Run on Windows (Git Bash), from this folder:

    npm install && npm run build && npm start

Then open http://localhost:3009 (or http://<your PC IP>:3009 on your phone, same Wi-Fi).

## What is in it
- Landing page with a scroll-driven 3D hero (React Three Fiber): six real template pages rise off a plinth and spread into a wall.
- Live editor demo on the landing page, templates gallery, pricing with monthly and yearly billing.
- Accounts (scrypt hashed passwords, session cookie), dashboard, template picker.
- Editor: click any text to type, inspector per section, add, duplicate, delete, drag to reorder, colour sets, fonts, corners, desktop, tablet and phone view, undo and redo, autosave, photo library and uploads.
- Paywall: free plan builds and previews; publishing needs a paid plan. Test mode checkout (card 4242 4242 4242 4242 works, 4000 0000 0000 0002 declines), invoices, cancel and resume.
- Published sites at /s/<name> with a working contact form that lands in the dashboard inbox, a visitor count and a "Made with Plinth" badge on lower plans.

Data lives in an embedded Postgres (PGlite) under `.data/`, so there is no database server and no paid service. Delete `.data/` to start fresh.

Template screenshots in `public/shots` come from `npm run shots` (app running on 3009), then rebuild.

Photographs: Unsplash, under the Unsplash licence. Source ids are in `photo-sources.txt`.

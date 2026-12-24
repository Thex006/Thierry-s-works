# Kitebright Studio website

The official site, in Hungarian (`/hu`) and English (`/en`). Ad clicks land on the form in the first screen.

Run it: `cd kitebright-site && npm install && npm run build && npm start`, then open http://localhost:3013. Checks: `npm test` and `npm run lint`.

**Where things are**
- `lib/copy.ts`: every word on the page, both languages.
- `lib/privacy.ts`: the privacy notice. It describes `lib/receiveLead.ts`, so change them together.
- `components/KiteStage.tsx`: the hero. Its colour fields are a kite seen from very close; scrolling pulls back until the whole kite shows.

**Enquiries** go from the form to `/api/lead`, then by Resend to the Kitebright inbox. Replying writes to the person who asked. Nothing is stored in a database. `RESEND_API_KEY` is a Cloudflare secret; the two addresses are in `wrangler.jsonc`. Without them the form shows an error and offers an email link.

**Ads:** add `utm_source`, `utm_medium` and `utm_campaign` to the ad link and they appear in the enquiry. There are no cookies or trackers. Adding a Meta or Google pixel needs a cookie consent banner and a new privacy notice first.

**Hosting:** a static export on Cloudflare Pages (free, business use allowed). `functions/` picks the language on `/` and receives the form. Publish with `npm run deploy`.

**Design:** colours come only from the logo and the type is Poppins. This bends the landing page skill's neutral dark backgrounds and floating nav pill, so the site looks like Kitebright and not like the demos.

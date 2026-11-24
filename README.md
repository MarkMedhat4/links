# markmedhat — personal link-in-bio website

A simple, modern, mobile-first link-in-bio page for **Mark Medhat**
(AASTMT Engineering, ECE). Built with plain HTML, CSS and JavaScript —
no frameworks, no build step.

## Project structure

```
markmedhat/
├── index.html
├── style.css
├── script.js
├── manifest.json
├── service-worker.js
├── assets/
│   ├── profile.jpg
│   ├── icon-192.png
│   └── icon-512.png
└── README.md
```

## What's included

- Profile header with avatar, name, bio and social icon row
  (Instagram, WhatsApp, YouTube, Pinterest, Snapchat).
- Ten link cards: Pinterest, Gmail (`mailto:`), GitHub, LinkedIn,
  YouTube, WhatsApp, Portfolio (styled distinctly), Instagram, Snapchat,
  Freelance Yard.
- Follow buttons + an email subscribe form with client-side validation
  and success/error feedback.
- QR code that always points at the page's own URL, generated client-side
  (works automatically after every Vercel deploy — no manual regeneration).
- PWA support: installable on Android/Chrome via an in-page "Install"
  button, with manual "Add to Home Screen" instructions shown on iOS
  Safari (Apple doesn't expose an install prompt there).
- Offline app-shell caching via a service worker.

## Important decisions / assumptions

- **Facebook icon:** omitted from the social row — no Facebook profile
  link was provided. Add one in `index.html` (there's a commented
  example right where it belongs) whenever you have a link.
- **No reference image was usable as a layout spec.** The file uploaded
  alongside this brief (`pp.png`) is your headshot, not a UI mockup, so
  it's used as the profile photo rather than as a design reference. The
  layout instead follows the written spec: pastel blue→pink→brown
  gradient, circular avatar, white rounded cards, minimal styling.
- **Icons:** Font Awesome, loaded from a CDN (`cdnjs`), as requested.
- **QR code:** generated client-side with `qrcode.js` (CDN), targeting
  `window.location.href` by default, so it never goes stale across
  redeploys. You can hard-code a URL instead — see `script.js`.

## ⚠️ Subscription form — backend not connected yet

The brief explicitly asked not to fake a subscription system, so the
form is fully built (validation, loading/success/error states) but
**does not store emails anywhere until you connect a real endpoint**.
Until then, submitting shows an honest "not connected" message instead
of a fake success.

To connect it (2 minutes, no server required):

1. Go to [formspree.io](https://formspree.io) and create a free form.
   You'll get an endpoint like `https://formspree.io/f/xxxxxxx`.
2. Open `script.js` and set:
   ```js
   const SUBSCRIBE_ENDPOINT = "https://formspree.io/f/xxxxxxx";
   ```
3. Redeploy. Submissions will now arrive in your Formspree dashboard
   (and can be forwarded to Mailchimp, a Google Sheet, Zapier, etc.).

Any provider that accepts a JSON `POST` with an `email` field will work
(Formspree, Getform, Basin, a Supabase Edge Function, your own API...).

## Running locally

No build step needed. Any static file server works, for example:

```bash
npx serve .
# or
python3 -m http.server 5500
```

Service workers require `http://localhost` or `https://`, not
`file://`, so use one of the above rather than double-clicking
`index.html` if you want to test the install/offline behavior.

## Deploying

### 1. Push to GitHub

```bash
cd markmedhat
git init
git add .
git commit -m "Initial commit: markmedhat link-in-bio site"
git branch -M main
git remote add origin https://github.com/<your-username>/markmedhat-links.git
git push -u origin main
```

### 2. Deploy on Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import the
   `markmedhat-links` repository.
2. Framework preset: **Other** (static site) — no build command, no
   output directory override needed; Vercel will serve the files as-is.
3. Click **Deploy**.
4. Your site will be live at `https://markmedhat-links.vercel.app`
   (or your custom domain, if you attach one).

The QR code will automatically point at whatever URL the page is
served from — nothing to regenerate after deploys.

## Customizing

- **Colors / spacing / radius:** all defined once as CSS custom
  properties at the top of `style.css` (`:root { ... }`) — change them
  there, not in individual components.
- **Links:** each card is a plain `<a>` in `index.html` — edit the
  `href`, title and subtitle directly.
- **Icons sizes:** `assets/icon-192.png` and `assets/icon-512.png` were
  generated from your profile photo as placeholders. Swap in a proper
  square logo/avatar for best results on home screens.

## Browser support

Modern evergreen browsers (Chrome, Edge, Safari, Firefox) on desktop
and mobile. PWA install works on Chrome/Edge (Android & desktop); on
iOS Safari, use the in-page "Add to Home Screen" instructions.

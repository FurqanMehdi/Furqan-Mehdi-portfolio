# Furqan Mehdi — QA Engineer Portfolio

A responsive, framework-free portfolio built with HTML, CSS, and JavaScript.

## Preview locally
1. Extract the ZIP to a folder.
2. Open `index.html` in Chrome or another modern browser.
3. Open `services.html` for the dedicated Services page.

## Design theme
**Executive Blue / Midnight Studio** — a deep navy editorial hero, bright white and ice-blue content sections, electric-blue interaction accents, and restrained red details inspired by the supplied suit and tie. Typography uses Manrope and DM Sans.

## Folder structure
- `index.html` — single-page portfolio with About, Experience, Skills, Projects, Proof of Work, genuine Upwork feedback, Services preview, and WhatsApp enquiry form.
- `services.html` — separate Services page with service details, custom QA information, and its own WhatsApp enquiry form.
- `assets/css/styles.css` — responsive theme, layout, typography, interactions and animations.
- `assets/js/main.js` — mobile navigation, project filters, feedback screenshot lightbox, WhatsApp forms and scroll-reveal effects.
- `assets/images/profile/` — crisp upper-body hero crop and full-body About portrait.
- `assets/images/testimonials/` — original Upwork screenshots supplied by the user.

## Profile photo behavior
- Hero photo appears at viewport widths above 1000px, including 1020px and 1080px laptop widths.
- Hero uses an upper-body crop from the supplied original image; no stretching or forced enlargement is applied.
- The About section uses the full original portrait.
- Profile photos are hidden at 1000px and below (tablet and mobile).

## WhatsApp enquiry forms
Both forms prepare a WhatsApp message for `+92 321 3236799`. The visitor reviews the message and presses Send in WhatsApp. The static site does not store or send submissions automatically.

## Before deployment
- Verify the CV URL and social profile URLs.
- Test on desktop, 1020px/1080px laptop, tablet, and mobile.
- Keep `index.html`, `services.html`, and the full `assets` folder together.

No build command or framework is required. For Vercel static deployment, use the project root as the output directory.


Theme note: This version uses the fixed Executive Blue light theme. The dark-mode toggle and its switching code have been removed.

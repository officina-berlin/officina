# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Marketing site for Officina Kreuzberg, a member-run coworking space in Berlin. Eleventy 2 + Nunjucks + Tailwind 4, edited through Decap CMS, deployed on Netlify. Node 22 / yarn 1 (`.tool-versions`). There is no test suite and no linter — only `yarn format` (Prettier, also run on staged files by husky + lint-staged).

## Commands

```bash
yarn install
yarn start    # dev: tailwind --watch + eleventy --serve concurrently (http://localhost:8080)
yarn build    # prod: prebuild runs tailwind --minify, then ELEVENTY_ENV=production eleventy
yarn format   # prettier --write on src
```

CSS is **not** built by Eleventy. `npx @tailwindcss/cli` writes `src/_assets/css/styles.css` straight to `_site/css/styles.css`, outside the Eleventy pipeline. There is no `tailwind.config.js`: theme tokens (colours, fonts, custom sizes) and `@source` paths live in `styles.css` itself, and `@source` paths are relative to that file. Running `yarn dev` or bare `eleventy` alone produces a site with no stylesheet; use `yarn start` / `yarn build`. `src/_assets/css/style.css` (singular) is in `.eleventyignore` but does not exist — the real entry point is `styles.css`.

## Architecture

### Two kinds of content

1. **Pages** — `src/en/*.md` and `src/de/*.md`. Each declares an explicit `permalink` (`/en/about.html`, `/en/events/index.html`, …) and a `layout`. Almost all their copy lives in front matter fields (`fix_desk_title`, `the_collective`, `contact_cta`, …) which the `.njk` layouts read as bare Nunjucks variables, usually with an inline English fallback (`{{ contact_cta or "Click here for the form" }}`). The markdown body renders as `{{ content | safe }}`.
2. **Collection items** — `src/en/{collective,artists,events}/*.md`. Each folder has a directory data file (`collective.json` etc.) containing `{ "permalink": false }`, so items never become pages. They are pulled into a page by their `tags` value: `collections.collective`, `collections.artist`, `collections.event`, sorted with the custom filters `sortByPosition` / `sortByDateDesc` (`sortByName` exists but is unused and would not work — it subtracts strings). Item bodies render via `item.templateContent`.

Adding a section to a page usually means adding a front-matter field plus the matching field in `src/admin/config.yml`, not adding a template.

### Feature flags

`src/_data/features.js` exposes `features.*` to every template. Two flags, both off by default and overridable per build with an env var.

`features.room` (`SHOW_ROOM=true`) hides the private room offer that has not been agreed with the collective yet — the room card in `index.njk`, FAQ entries marked `room: true`, and every piece of copy that mentions the room. Room-dependent copy lives in the content files as a `_room` variant next to the normal field (`meta_description` / `meta_description_room`, `availability` / `availability_room`, `key_facts` / `key_facts_room`, `contact_text` / `contact_text_room`, and per FAQ item `a` / `a_room`); the template picks the `_room` one only when the flag is on. `layout.njk` switches inline too: the fallback description, the JSON-LD `priceRange`, and the room entry in `makesOffer`. To retire the flag: drop the `_room` fields into their base fields, remove the `room:` markers, and delete the flag and its template conditionals.

`features.spaces` (`SHOW_SPACES=true`) hides the darkroom and workshop room in the basement, which have no price yet. Their page (`src/{en,de}/spaces.md`, layout `spaces.njk`, one block per entry in its `rooms` list, every button a `mailto:`) is not built at all while the flag is off: `.eleventy.js` adds it to `eleventyConfig.ignores`, so it has no URL, no sitemap entry and no hreflang pair. With the flag on, it also turns on `spaces-teaser.njk` on the home and events pages (`spaces_teaser` / `spaces_cta`), the FAQ entries marked `spaces: true`, the JSON-LD `amenityFeature`, and a section in `/llms.txt`. To retire it: delete the ignore and the conditionals, and remove the `spaces:` markers.

### Layouts

`layout.njk` is the shell: `<head>` (SEO, hreflang, JSON-LD LocalBusiness with the real address and price range), header, `<main hx-boost="true">`, footer, cookie banner. Page layouts wrapping it: `index.njk` (home, both languages — hero, about, desk cards, trial-day calendar, FAQ), `collective.njk`, `artists.njk`, `events.njk`, `spaces.njk`, and `landing.njk` (about — just includes `about.njk` + `what-we-do.njk` + `contact.njk`). The inner pages open with `page-hero.njk` (title, intro, tilted photo): set `heroText`, `heroAlt` and optionally `heroCta` / `heroCtaHref` before including it. Their style follows the home page: Hany titles, a `max-w-(--breakpoint-lg)` container, photos in `border-2 border-ink rounded-xl` with a small rotation, and outline buttons (`border border-ink rounded-xl px-3 py-1`). `imprint.njk` renders `/en/imprint` and `/de/imprint`: the legal facts come from `src/_data/legal.json` (one copy for both languages, editable in the CMS), only the labels are page front matter, and empty fields are hidden. The privacy policy (`src/de/privacy.md` is binding, `src/en/privacy.md` a translation, layout `text-page.njk`) describes every third party the site talks to – Netlify, PostHog (EU host, cookieless until consent), Google Calendar, OpenStreetMap tiles, and where the application form goes (Netlify Forms with its Akismet spam check, n8n on a Raspberry Pi at Officina, reached through a WireGuard relay on a DigitalOcean server, Trello, Slack), and the gift card sale (Stripe payment page, Lexware Office invoice, Trello card, Slack, email, the printable card page without analytics). Adding a service, an embed or a PostHog feature means updating both files. The trial-day calendar iframe has no `src` until the visitor clicks "Show the calendar" (`data-load-calendar` in `index.js`); the policy relies on Google getting nothing before that, so do not put the `src` back.

SEO fields on a page: `seo_title` → `<title>`, `meta_description` → description/OG, `image` → OG image, `title` → the visible H1. Pages set `sitemapIgnore: true` to stay out of `sitemap.xml.njk`.

Every absolute URL (canonical, hreflang, `og:url`, JSON-LD, sitemap) comes from the `absoluteUrl` filter in `.eleventy.js`, whose base is `https://www.officina.berlin`. Netlify 301s the apex to www, so that base and the `Sitemap:` line in `src/robots.txt` have to stay on the www host or every canonical points at a redirect.

`<lastmod>` in the sitemap is the date of the last commit that touched the page's source file — the `lastModified` filter walks `git log` once per build and caches it — and is left out entirely when git has nothing for that file. Don't go back to `page.date`: Netlify clones fresh on every build, so mtimes are the deploy time and every page would look like it changed.

`src/llms.txt.njk` renders `/llms.txt` for AI assistants from the English home page's front matter (desk titles, prices, availability and every FAQ answer, HTML stripped), so CMS edits reach it without a second copy of the facts. The same reasoning drives the `key_facts` field: the FAQ answers sit inside `<details>`, which not every crawler expands, so price, address, notice period and trial-day terms are repeated as plain text above the accordion.

### Images

Two conventions coexist and they are easy to mix up:

- Front matter written by the CMS uses `/src/_assets/images/uploads/foo.jpg` (Decap's `media_folder` is `/src/_assets/images/uploads` with no `public_folder`).
- The `{% image src, alt, width, classes %}` shortcode (`.eleventy.js`) prefixes a leading `.`, so `/src/…` resolves to the on-disk file. It runs eleventy-img, emits WebP at a single width (default 600) into `_site/img/`, and **throws if `alt` is undefined**.
- For raw `src`/`href` in HTML (e.g. the OG tag in `layout.njk`), the served path is `/_assets/…` — `layout.njk` does `image | replace('/src/', '/')` to convert. `src/_assets` is passthrough-copied verbatim.

Vendored browser deps (leaflet, htmx, posthog) are passthrough-copied out of `node_modules` in `.eleventy.js` and imported as plain ES modules by `src/_assets/js/index.js`; there is no bundler.

### Dark mode

Auto / Light / Dark, switched in the footer. Auto follows `prefers-color-scheme` and stores nothing; Light and Dark go into `localStorage['officina-theme']` and onto `<html data-theme>`, which the inline script at the top of `layout.njk` restores before the first paint. The custom `dark:` variant in `styles.css` covers both cases. Most of it is two tokens that flip: **use `ink` (text, borders, filled buttons) and `paper` (backgrounds), not `black`/`white`**, or the element stays black on the dark page. `black`/`white` are kept on purpose on the pink `kobi` surfaces (cookie banner, price badge), which stay light in both themes. Black artwork needs a `dark:` fix of its own: the footer icons use `dark:invert`, the logo GIF (opaque white background) `dark:invert dark:mix-blend-screen`, and the background doodles are the `bg-smiley` / `bg-desk` utilities, which swap to `*-dark.svg` copies. The privacy policy mentions the stored choice. The OSM map tiles and the Google Calendar iframe stay light.

### i18n

`EleventyI18nPlugin` with `defaultLanguage: 'en'`; language comes from the `src/en` / `src/de` directory. `src/_data/eleventyComputed.js` maps `page.lang` to the translated `menu` labels used by `header.njk`. German is partial — only `index.md` and `about.md` exist under `src/de`, and the header's collective/events links are hardcoded to `/en/…` for both languages. Netlify does the language negotiation for `/` (see `netlify.toml`): `Accept-Language: de` → `/de/`, everything else → `/en/`.

### Application form

`/en/apply/` and `/de/apply/` (layout `apply.njk`) hold the desk application form that replaced the Google Form "Officina - Waiting List". It is a Netlify Forms form named `waiting-list`: Netlify detects it in the deployed HTML (`data-netlify`, honeypot `bot-field`), stores every submission (Netlify UI → Forms) and posts each verified one to the n8n workflow "On Website Application → Trello People card", which checks the JWS signature, finds the person's card on the "Officina - People" Trello board by email or full name (same rules as the trial-day workflow) or copies the template card into Recruiting, comments the answers, posts in Slack `#people` and emails the applicant. The webhook is set in the Netlify UI (Notifications → Form submission notifications), not in this repo. Both languages post the same form, so the form name, the field names and the option values (English in both languages; German labels come from `ui.formValues`) are the contract with that n8n workflow – rename one and the workflow breaks. Netlify only keeps fields that were in the HTML at deploy time. The form has `hx-boost="false"` so it does a plain POST and the browser lands on `/<lang>/apply/thanks/` (`apply-thanks.njk`); that page view is the conversion in PostHog. The site is on a legacy free Netlify plan: 100 verified submissions per site per month.

### Gift card

`/gift-card/` (`src/gift-card.njk`) is the printable gift card for one month of flex desk. The n8n workflow "On Gift Card Sold → Lexware invoice + Trello card" emails each buyer one link per code, `/gift-card/?code=GIFT-XXXXX&to=…&from=…&until=dd.mm.yyyy`, and the page fills the card in the browser from that query string; nothing is stored. The parameter names are the contract with that workflow, which also computes `until` (purchase date + 6 months); without it the date line stays blank. The page is a standalone document, not `layout.njk`: no header, footer, htmx or PostHog, because PostHog records the full URL and this one carries the recipient's name. Keep it that way: the privacy policy (section "Gutschein kaufen") says the page has no analytics. Every size is a design pixel × `--u` (1/1480 of the card's width), so the card scales on screen and prints at exactly 148 × 105 mm on A4, back (turned 180°) above front for a top fold, with crop and fold marks. It uses the variable Hany (`src/_assets/fonts/Hany-variable.ttf`, width axis) instead of the static `Hany-m.otf`. The QR code points to the home page with UTM tags; the `qrencode` command that made it is in a comment next to it. `eleventyExcludeFromCollections` keeps the page out of the sitemap, and it has `noindex`.

The gift card terms are `src/de/gift-card-terms.md` (binding) and `src/en/gift-card-terms.md` (translation), layout `text-page.njk`, editable in the CMS under Legal. They hold the rules (new members only: no active membership in the 2 months before the start date; one card per person; several cards per buyer; the card can be passed on; the month starts on or before the date on the card) and the statutory withdrawal text and form. Stripe (terms checkbox), the card page, the email and the Lexware invoice link to them; the printed card shows `officina.berlin/gift-card-terms`, a language redirect in `netlify.toml`. A link is not enough for the withdrawal information, so the workflow's email ends with a plain-text copy of the German page (`termsLines` in "Prepare Sale"): change both together. The same node makes the "🎁 Gift card checks" checklist that the collective ticks on the Trello card when someone redeems a code.

The gift card banner (`src/_includes/gift-card-banner.njk`, included at the top of `layout.njk`, above the header and outside `<main>`) is temporary, for the Christmas 2026 sale. Its settings are in `src/_data/giftCardSale.js`: `PAYMENT_LINK` (the live Stripe payment link; empty = no banner), `UNTIL` (last day of the sale) and the copy in both languages. The button adds `client_reference_id=website-banner` to the link, which the workflow reports as the channel. A build after `UNTIL` leaves the banner out, and an inline script removes it from pages built before. Preview it with any link without committing one: `GIFT_CARD_URL=https://buy.stripe.com/test_… yarn start`. To retire it, delete both files and the include line.

### Client behaviour

Navigation is htmx-boosted: nav links carry `hx-get`/`hx-select="main"`/`hx-target="main"`/`hx-push-url`, and `<main>` has `hx-boost`. **Consequence: all page-level JS in `src/_assets/js/index.js` is registered on `htmx:load`, not `DOMContentLoaded`.** Anything new (map init, listeners) must follow that or it will break after the first client-side navigation. `htmx:load` fires once per loaded element – `<main>` plus the three language switches the nav links pull in with `hx-select-oob`, so the header and footer switches follow the page – so look things up in `event.target`, not `document`, or the handler runs four times per navigation. PostHog only initialises when the `officina-tracking` cookie is `accepted`, and is disabled on `localhost`.

### CMS and deploy

`/admin` runs Decap CMS via git-gateway on branch **`master`** — content editors commit straight to master, so schema changes in `src/admin/config.yml` must match the front-matter keys the templates read, or the CMS will silently drop fields on save. Netlify builds `npm run build` and publishes `_site/`; `netlify.toml` also holds the 301s for the retired `/en/desks` page (its content moved into `src/en/index.md`).

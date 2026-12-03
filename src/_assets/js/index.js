import './htmx.js';
import { map as lMap, tileLayer, marker, Browser } from './leaflet.js';
import posthog from './posthog.js';

// MAP
// htmx:load fires once per element it brings in: <body> on the first load,
// then <main> and each language switch (see `hx-select-oob` in header.njk) on
// every navigation. Look only inside the element that just loaded, or the map
// would be set up again for each of those and Leaflet throws "Map container is
// already initialized".
document.body.addEventListener('htmx:load', function (event) {
  if (event.target.querySelector('#map')) {
    const position = [52.48839587601789, 13.419732288736586];

    const options = {
      scrollWheelZoom: false,
      dragging: Browser.mobile,
      tap: Browser.mobile,
    };

    const map = lMap('map', options).setView(position, 17);

    tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    marker(position).addTo(map).bindPopup('Officina').openPopup();
  }
});

// Sidebar
// The header lives outside <main>, so htmx never re-renders it. Registering on
// htmx:load would stack a second listener on the same button after every
// boosted navigation, and the extra toggle would cancel the first one out — so
// this one is delegated and bound once.
document.addEventListener('click', function (event) {
  if (!(event.target instanceof Element)) return;

  if (event.target.closest('#sidebar-open')) {
    document.getElementById('sidebar').classList.toggle('hidden');
  } else if (event.target.closest('#sidebar a[hx-push-url="true"]')) {
    document.getElementById('sidebar').classList.add('hidden');
  }
});

// Colour theme
//
// Auto follows the OS and stores nothing. Light and Dark are remembered in
// localStorage and set as `data-theme` on <html>, which the `dark` variant in
// styles.css reads; the inline script at the top of layout.njk puts a stored
// choice back before the first paint. <html> is never swapped by htmx, so the
// attribute is the one place to read the current choice from.
const THEME_KEY = 'officina-theme';

// A boosted link inside <main> swaps the whole body, footer included, back to
// the server-rendered Auto – hence htmx:load, scoped like the map.
function syncThemeSwitch(root) {
  const current = document.documentElement.dataset.theme || 'auto';
  for (const button of root.querySelectorAll('[data-theme-choice]')) {
    button.setAttribute(
      'aria-pressed',
      String(button.dataset.themeChoice === current)
    );
  }
}

// The browser's toolbar colour. The two theme-color metas only know the OS
// setting, so once the page is up they both get whatever paper is showing.
function syncThemeColor() {
  const paper = getComputedStyle(document.documentElement)
    .getPropertyValue('--color-paper')
    .trim();
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.content = paper;
  }
}

document.body.addEventListener('htmx:load', function (event) {
  syncThemeSwitch(event.target);
});

window
  .matchMedia('(prefers-color-scheme: dark)')
  .addEventListener('change', syncThemeColor);
syncThemeColor();

document.addEventListener('click', function (event) {
  if (!(event.target instanceof Element)) return;

  const button = event.target.closest('[data-theme-choice]');
  if (!button) return;

  const choice = button.dataset.themeChoice;
  const root = document.documentElement;

  if (choice === 'auto') delete root.dataset.theme;
  else root.dataset.theme = choice;

  // Private windows and blocked storage throw here; the choice then lasts
  // until the next full page load, which is fine.
  try {
    if (choice === 'auto') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch (error) {}

  syncThemeSwitch(document);
  syncThemeColor();
});

// Posthog
//
// `cookieless_mode: 'on_reject'` means every visitor is counted from their very
// first pageview, whether or not they ever answer the banner: until someone
// explicitly accepts, PostHog stores nothing on the device and identifies the
// visit with a hash it computes server-side. Only an explicit "accept" switches
// it to cookies, which is what buys us country data and returning visitors for
// that slice. Nothing is counted at all if "Cookieless server hash mode" is off
// in the project settings – PostHog drops cookieless events on the floor.
//
// `opt_out_capturing_by_default` is what makes the "whether or not they answer"
// part true: `on_reject` only falls back to cookieless capture for visitors
// PostHog considers *rejected*, and an unanswered banner counts as rejected only
// when this is on. Without it a visitor who ignores the banner is neither
// cookied nor counted – `is_capturing()` is false and not even the landing
// pageview is sent.
const isDev = window.location.hostname === 'localhost';

posthog.init('phc_QWGNI9ad9Jo4kLsAmzp1fi2sPF6rP3riSUVYrm51EJP', {
  api_host: 'https://eu.i.posthog.com',
  cookieless_mode: 'on_reject',
  opt_out_capturing_by_default: true,
  // <main> is hx-boost'ed, so most navigation is pushState and never reloads
  // the page. Without this the only pageview we would ever see is the one the
  // visitor landed on.
  capture_pageview: 'history_change',
  // Keeps dev traffic out of the numbers. Opting out is not enough: under
  // `on_reject` an opted-out visitor is still captured, cookielessly, which is
  // the whole point of that mode. Dropping the event in before_send is the only
  // thing that actually stops it leaving the browser.
  before_send: isDev ? () => null : undefined,
  debug: isDev,
});

// Which language someone actually read the site in, on every event – the German
// half of the audience is otherwise only visible through URL prefixes.
posthog.register({ site_language: document.documentElement.lang });

// Conversion tracking
//
// Every link that counts as interest: the application form, the email address,
// the social profiles. Matching on href rather than on a hand-placed attribute
// means a new link in a FAQ answer or a translated page is counted without
// anyone remembering to annotate it. Sending the form is not an event of its
// own: it lands on /<lang>/apply/thanks/, and that page view is the conversion.
//
// Our own profiles only, not the whole of instagram.com/facebook.com: the events
// archive is a wall of links to past facebook.com/events/… and instagram.com/p/…
// posts, and counting those as "went to follow us" would drown out the real
// thing.
const socialProfiles = [
  'instagram.com/officinakreuzberg',
  'facebook.com/OfficinaNeukoelln',
];

function conversionEventFor(href) {
  if (/^\/(en|de)\/apply\/?(?:[?#]|$)/.test(href)) return 'apply_click';
  if (href.startsWith('mailto:')) return 'email_click';
  if (socialProfiles.some((profile) => href.includes(profile))) {
    return 'social_click';
  }
  return null;
}

document.addEventListener('click', function (event) {
  if (!(event.target instanceof Element)) return;

  const link = event.target.closest('a[href]');
  if (!link) return;

  const eventName = conversionEventFor(link.getAttribute('href'));
  if (!eventName) return;

  posthog.capture(eventName, {
    // Which of the several identical apply buttons this was – set explicitly
    // via data-ph-location, and otherwise the enclosing section.
    location: link.dataset.phLocation || link.closest('[id]')?.id || 'unknown',
    link_text: link.innerText.trim().replace(/\s+/g, ' ').slice(0, 80),
  });
});

// Which questions someone opens is what they are unsure about before
// committing – price, notice period, accessibility, who else is there. The FAQ
// answers all of that, but only the ones people actually open tell us anything.
//
// `toggle` does not bubble, so this listens in the capture phase, which
// non-bubbling events still pass through on the way down. That also means it
// survives htmx swapping <main> without re-binding, unlike a listener on each
// <details>. Counted once per question per page load: whether someone opened it
// is the signal, not how many times they fiddled with it.
const faqOpened = new Set();

document.addEventListener(
  'toggle',
  function (event) {
    const details = event.target;
    if (!(details instanceof HTMLDetailsElement) || !details.open) return;
    if (!details.closest('#faq')) return;

    // The summary holds the question and a decorative "+", so take the question.
    const question = details
      .querySelector('summary span')
      ?.innerText.trim()
      .replace(/\s+/g, ' ')
      .slice(0, 120);

    if (!question || faqOpened.has(question)) return;

    faqOpened.add(question);
    posthog.capture('faq_open', { question });
  },
  true
);

// The trial day is booked in a cross-origin Google Calendar iframe, so the
// booking itself is invisible to us. Reaching the calendar at all is the
// strongest signal we can get, and it is the step before the best offer we have.
//
// The iframe lives inside <main>, which htmx replaces wholesale, so this has to
// hook htmx:load like the map above: someone who lands on /en/about and then
// clicks "Desks" only ever gets the calendar through a boosted swap, and a
// module-scope lookup would have found nothing at startup. Captured once per
// page load – the flag survives the swaps, the observer does not.
let trialCalendarObserver = null;
let trialCalendarCaptured = false;

document.body.addEventListener('htmx:load', function (event) {
  if (trialCalendarCaptured || !('IntersectionObserver' in window)) return;

  // The section, not the iframe: the iframe stays hidden until the visitor
  // asks for it, and a hidden element never intersects. Scoped to the loaded
  // element for the same reason as the map.
  const calendar = event.target.querySelector('#trial-calendar-box');
  if (!calendar) return;

  if (trialCalendarObserver) trialCalendarObserver.disconnect();

  trialCalendarObserver = new IntersectionObserver(
    (entries) => {
      // disconnect() does not cancel callbacks already queued for this frame,
      // so the flag has to be re-checked here and not only where the observer
      // is attached – otherwise one scroll past the iframe captures twice.
      if (trialCalendarCaptured) return;
      if (!entries.some((entry) => entry.isIntersecting)) return;

      trialCalendarCaptured = true;
      posthog.capture('trial_calendar_view');
      trialCalendarObserver.disconnect();
    },
    // The iframe is ~1000px tall on mobile; a high threshold would need more of
    // it on screen at once than a phone viewport can show.
    { threshold: 0.15 }
  );

  trialCalendarObserver.observe(calendar);
});

// The iframe ships without a src, so Google gets nothing – not even the IP
// address – until the visitor clicks "Show the calendar"; the privacy policy
// relies on that. Delegated and bound once, like the sidebar: the button sits
// in <main>, which htmx swaps. Asking for the calendar is also a stronger
// signal than scrolling past it, so it gets its own event.
document.addEventListener('click', function (event) {
  if (!(event.target instanceof Element)) return;

  const button = event.target.closest('[data-load-calendar]');
  if (!button) return;

  const calendar = document.getElementById('trial-calendar');
  if (!calendar || !calendar.dataset.src) return;

  calendar.src = calendar.dataset.src;
  calendar.hidden = false;
  button.closest('[data-calendar-consent]')?.remove();
  posthog.capture('trial_calendar_load');
});

// Reaching the calendar is not the same as using it, and the booking itself is
// unknowable: Google's scheduling iframe posts no message to the parent and
// there is no success redirect, so nothing on this page can see a confirmed
// booking. Focus is as close as we get – clicking into a cross-origin iframe
// blurs the window and leaves it as document.activeElement.
//
// Bound once at window level and resolved at event time, so htmx swapping the
// iframe out from under us does not matter. It can also fire if someone with
// the calendar already focused switches app, which is a rarer way to reach the
// same conclusion – they were engaging with it.
let trialCalendarInteracted = false;

window.addEventListener('blur', function () {
  if (trialCalendarInteracted) return;
  if (document.activeElement?.id !== 'trial-calendar') return;

  trialCalendarInteracted = true;
  posthog.capture('trial_calendar_interact');
});

// Application form
//
// A plain POST to Netlify (see apply.njk), so the page stays until Netlify
// answers – a second click in that time would file a second card on Trello.
// Delegated and bound once, like the sidebar: the form sits in <main>. The
// browser has already checked the required fields when `submit` fires.
document.addEventListener('submit', function (event) {
  if (!(event.target instanceof HTMLFormElement)) return;
  if (event.target.getAttribute('name') !== 'waiting-list') return;

  event.target
    .querySelector('[data-apply-submit]')
    ?.setAttribute('disabled', '');
});

// The back button from the thanks page restores this page from the bfcache,
// disabled button included.
window.addEventListener('pageshow', function (event) {
  if (!event.persisted) return;

  document
    .querySelector('form[name="waiting-list"] [data-apply-submit]')
    ?.removeAttribute('disabled');
});

// Cookie consent
//
// PostHog itself remembers the choice, so there is no cookie for us to manage:
// "pending" means nobody has answered and the banner is due. Bound once and
// delegated, for the same reason as the sidebar above – this markup sits
// outside <main>, but htmx:load would still stack a listener per navigation.
const banner = document.getElementById('cookie-banner');

const setBannerVisible = (visible) => {
  banner.classList.toggle('fixed', visible);
  banner.classList.toggle('hidden', !visible);
};

document.addEventListener('click', function (event) {
  if (!(event.target instanceof Element)) return;

  if (event.target.closest('#accept-cookie')) {
    posthog.opt_in_capturing();
    setBannerVisible(false);
  } else if (event.target.closest('#decline-cookie')) {
    posthog.opt_out_capturing();
    setBannerVisible(false);
  } else if (event.target.closest('#show-cookie-banner')) {
    setBannerVisible(true);
  }
});

setBannerVisible(posthog.get_explicit_consent_status() === 'pending');

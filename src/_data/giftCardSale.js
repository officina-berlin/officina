// The temporary gift card banner at the top of every page that uses layout.njk
// (src/_includes/gift-card-banner.njk), for the Christmas 2026 sale.
//
// PAYMENT_LINK: the live Stripe payment link. While it is empty, there is no
//   banner. The banner adds ?client_reference_id=website-banner, so the n8n
//   workflow "On Gift Card Sold" writes "Channel: website-banner" on the
//   Trello card.
// UNTIL: the last day of the sale, Berlin time. A build after that day leaves
//   the banner out, and a line of script in the banner hides it on pages that
//   were built before.
//
// Preview with another link (a test-mode one) without committing it:
//   GIFT_CARD_URL=https://buy.stripe.com/test_… yarn start
//
// To remove the banner for good: delete this file and
// src/_includes/gift-card-banner.njk, and its include line in layout.njk.
const PAYMENT_LINK = 'https://buy.stripe.com/9B600jatu6pZgaWgsM4ko00';
const UNTIL = '2026-12-27';
const PRICE = 99;

const link = process.env.GIFT_CARD_URL || PAYMENT_LINK;
// December is winter time in Berlin: UTC+1.
const endsAt = Date.parse(UNTIL + 'T23:59:59+01:00');

module.exports = {
  active: Boolean(link) && Date.now() <= endsAt,
  url: link
    ? link +
      (link.includes('?') ? '&' : '?') +
      'client_reference_id=website-banner'
    : '',
  endsAt,
  text: {
    en: {
      label: 'Gift card',
      // The banner reads: gift, where (hidden on phones), ": ", price, the
      // normal flex desk price (`flexDeskPrice` in layout.njk) and a full stop.
      gift: 'Give someone a month of flex desk',
      where: 'at Officina',
      price: PRICE + ' € instead of',
      cta: 'Buy a gift card',
      terms: 'Terms',
    },
    de: {
      label: 'Gutschein',
      gift: 'Verschenk einen Monat Flex Desk',
      where: 'bei Officina',
      price: PRICE + ' € statt',
      cta: 'Gutschein kaufen',
      terms: 'Bedingungen',
    },
  },
};

---
layout: text-page.njk
permalink: /en/privacy.html
title: Privacy policy
seo_title: Privacy policy – Officina Kreuzberg
meta_description: >-
  What personal data officina.berlin processes, why, on which legal basis, and
  what your rights are.
sitemapIgnore: true
---

This policy explains which personal data we process when you visit officina.berlin, buy a gift card or contact us, and what your rights are. It is a translation; the <a href="/de/privacy">German version</a> is the binding one.

## Controller

{{ legal.name }}<br>
{{ legal.street }}<br>
{{ legal.postal_code }} {{ legal.city }}, Germany<br>
Email: <a href="mailto:{{ legal.email }}">{{ legal.email }}</a>

Represented by the partners: {{ legal.represented_by }}

## Hosting

The website is hosted by Netlify, Inc. (USA). On every request, Netlify processes the technical data needed to deliver the page: IP address, date and time, requested address, referrer, browser and operating system. This data is also used to keep the service secure.

The legal basis is our legitimate interest in a secure and reliable website (Art. 6(1)(f) GDPR). We have a data processing agreement with Netlify. Transfers to the USA rely on the EU-US Data Privacy Framework or on the European Commission's standard contractual clauses.

## Fonts

All fonts are served from our own server. The site makes no connection to Google Fonts or any other font service.

## Colour theme

If you choose "Light" or "Dark" at the bottom of the page, your browser remembers that choice in its local storage, so the next page opens in the same colours. The setting stays on your device and is never sent to us or anyone else. Choosing "Auto" deletes it, and the site follows your device's setting again.

The legal basis is § 25(2) no. 2 TDDDG: storing the choice is strictly necessary to provide the setting you asked for.

## Analytics with PostHog

We use PostHog (PostHog Inc., USA) to understand how the website is used. The data is processed on servers in the EU (Frankfurt am Main, Germany).

### Without your consent

As long as you do not click "Accept cookies", PostHog stores nothing on your device – no cookies, no local storage. It records:

- which pages you view and which page you came from,
- clicks on links and buttons, including where they are on the page (for heatmaps),
- which FAQ questions you open, and whether you reach or open the booking calendar,
- page load times (Web Vitals),
- language, browser, operating system and device type,
- your IP address, from which PostHog derives your approximate location (country, city).

To group the page views of one day, PostHog computes a hash on its server from your IP address, your browser's user agent and a key that changes every day. It cannot be used to follow a visit across days.

The legal basis is our legitimate interest in improving the website and seeing what information people look for (Art. 6(1)(f) GDPR). You can object at any time, for example by email.

### With your consent

If you click "Accept cookies", PostHog also stores a random identifier in a cookie and in your browser's local storage. This tells us whether you have visited before.

The legal basis is your consent (Art. 6(1)(a) GDPR, § 25(1) TDDDG). You can withdraw it at any time with "Cookie settings" at the bottom of every page.

PostHog acts as our processor. Where data reaches PostHog Inc. in the USA, the transfer relies on the EU-US Data Privacy Framework or on standard contractual clauses. We delete the data once we no longer need it for analysis.

## Booking a trial day (Google Calendar)

You book a trial day in an appointment calendar from Google (Google Ireland Limited, Ireland). The calendar only loads when you click "Show the calendar". Before that, the page makes no connection to Google.

Once you open it, Google receives your IP address and technical data about your browser, and may set cookies. The legal basis is the consent you give with that click (Art. 6(1)(a) GDPR, § 25(1) TDDDG). If you book a slot, Google and we process what you enter there (for example name, email address and the chosen slot) to organise the trial day (Art. 6(1)(b) GDPR).

Google may transfer data to Google LLC in the USA, based on the EU-US Data Privacy Framework. More: <a href="https://policies.google.com/privacy?hl=en" target="_blank" rel="noopener">Google's privacy policy</a>.

## Applying for a desk (form)

With the form on the "Apply for a desk" page, you send us your name, your email address, what you do, which desk you are looking for, from when and for how long – and, if you like, your website, how you found us, your address for the invoices and a message. We use this to handle your application, invite you for a trial day and, if it works for both sides, prepare the contract and the invoices (Art. 6(1)(b) GDPR).

Netlify receives the form (see "Hosting") and stores the application for us. Netlify checks every application for spam with the Akismet service (Automattic Inc., USA), which receives the content and technical data such as your IP address. Our automation (n8n) then copies the answers to a card in Trello (Atlassian), where the collective handles the applications, and announces the application in our internal Slack channel (Slack Technologies). n8n runs on our own computer in our space in Berlin and stores the data there; the connection to it goes through a server of DigitalOcean, LLC (USA), which only forwards it. You get a confirmation email with a link to book a trial day.

Netlify, DigitalOcean, Atlassian and Slack process the data for us as our processors. Where data is processed outside the EU, the transfer relies on the EU-US Data Privacy Framework or on the European Commission's standard contractual clauses. If your application does not lead to a membership, we delete your data once we no longer need it to offer you a desk.

## Buying a gift card

We sell our gift cards through a payment page of Stripe (Stripe Payments Europe, Ltd., Ireland). Stripe receives data only when you open the link to buy, and it can set cookies on its page. There you enter your name, your email address and your payment details, depending on the payment method also your billing address, and – if you like – a company and the name of the person you give the card to. Only Stripe sees your card or account details, not us.

We use this data to sell and send you the gift card, to issue the invoice and to redeem the card later (Art. 6(1)(b) GDPR). Without a name, an email address and a payment, we cannot sell you a gift card. We get the name of the person who receives the card from you; we print it on the card and use it to recognise the person when they redeem it (legitimate interest, Art. 6(1)(f) GDPR).

After the payment, Stripe reports the sale to our automation (n8n, see above). n8n creates the invoice in Lexware Office (Haufe-Lexware GmbH & Co. KG, Freiburg, Germany), creates a Trello card with the gift card code, the recipient's name and your details, announces the sale in our internal Slack channel and emails you the code and the invoice. The link in that email opens the printable card on officina.berlin: the page reads the code and the names from the link, stores nothing and has no analytics. Netlify processes the request like any other (see "Hosting").

Stripe processes payment data partly as a controller in its own right, for example to prevent fraud and to meet legal obligations; the <a href="https://stripe.com/privacy" target="_blank" rel="noopener">Stripe privacy policy</a> applies to that. Lexware, Atlassian, Slack and DigitalOcean process the data for us as our processors. Where data is processed outside the EU, the transfer relies on the EU-US Data Privacy Framework or on the European Commission's standard contractual clauses.

We keep invoices and payment records for as long as tax and commercial law require, usually 8 to 10 years (Art. 6(1)(c) GDPR). We delete the other data once the gift card has been redeemed or has expired and no more claims can arise from it. When someone redeems a gift card, we handle their data like an application for a desk (see above).

## Contact by email

When you write to us, we process your email address and your message to reply (Art. 6(1)(b) or (f) GDPR). We delete the message once it is dealt with, unless a legal retention period applies.

## Map (OpenStreetMap)

On the "About" page, a map shows where we are. Your browser loads the map images from the servers of the OpenStreetMap Foundation (United Kingdom), which receives your IP address. The legal basis is our legitimate interest in showing our location (Art. 6(1)(f) GDPR). The European Commission has issued an adequacy decision for the United Kingdom.

## Links to Instagram and Facebook

Our Instagram and Facebook profiles are only linked, not embedded. Meta receives no data until you click one of these links.

## Your rights

You have the right of access (Art. 15 GDPR), rectification (Art. 16), erasure (Art. 17), restriction of processing (Art. 18), data portability (Art. 20), and to object to processing based on legitimate interests (Art. 21). You can withdraw a consent at any time with effect for the future (Art. 7(3)). Write to us at <a href="mailto:{{ legal.email }}">{{ legal.email }}</a>.

You can also complain to a data protection authority. The authority responsible for us is the Berlin Commissioner for Data Protection and Freedom of Information (Berliner Beauftragte für Datenschutz und Informationsfreiheit), Alt-Moabit 59–61, 10555 Berlin.

Last updated: December 2026

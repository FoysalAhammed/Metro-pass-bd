# Dhaka Metro Smart Ticketing

A small web app for Dhaka Metro Rail. You can buy a ticket, recharge a Rapid Pass,
check train times and see the metro lines on a live map.

## Pages

- Home: quick ticket buying, payment options and a short guide
- Quick Buy: select from and to station, see fare and time, then pay with bKash, Nagad or QR
- Rapid Pass: recharge a metro card and apply for a new pass
- Schedule: daily timetable for MRT Line 6 with next train and full headway list
- Route Map: live OpenStreetMap view of MRT Line 6, Line 1, Line 5 North and Line 5 South
- Travel Diary: create a journey card and download it as an image or a video
- Support and About: contact details and metro information

## Tech stack

- React 18 with Vite
- Tailwind CSS
- Framer Motion
- React Router
- React Icons
- Leaflet with OpenStreetMap tiles
- Canvas API for the travel diary image and video export

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed in the terminal.

For a production build:

```bash
npm run build
npm run preview
```

## Notes

MRT Line 6 data follows the published timetable. Line 1, Line 5 North and Line 5 South are
under construction, so their station positions are approximate and may change later.

## Cloudflare Turnstile

The ticket purchase form loads a Turnstile check once the stations and payment method are
selected. The Purchase Ticket button stays disabled until the check passes.

By default the app uses Cloudflare's test site key `1x00000000000000000000AA`, so the check
always passes in local development and demos. For production, copy `.env.example` to `.env`
and set your own site key:

```bash
VITE_TURNSTILE_SITE_KEY=your-site-key
```

This is a static frontend, so the token is only checked in the browser. For real bot
protection you also need to send the token to a server and verify it with the secret key
against `https://challenges.cloudflare.com/turnstile/v0/siteverify`.

## Developer

Foysal Ahammed

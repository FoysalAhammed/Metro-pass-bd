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

## Developer

Foysal Ahammed

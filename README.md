# StayFinder

A responsive student housing demo built with React, React Router, Tailwind CSS, Vite and Lucide. It includes property discovery, maps, comparison, dashboards and shared demo services backed by SQLite.

## Preview

![StayFinder homepage](docs/screenshots/home.jpg)

## Run locally

Use Node.js 24 or newer.

```sh
npm ci
npm test
npm run build
npm start
```

Open http://127.0.0.1:3000. The server creates `data/stayfinder.sqlite` on first run. Set `PORT` or `STAYFINDER_DB` to change the port or database location.

For development with live reload, run `npm run dev`.

## Optional integrations

Set `VITE_GOOGLE_MAPS_API_KEY` and optionally `VITE_GOOGLE_MAP_ID` in `.env.local` before building for maps and nearby search. 

Set `OPENAI_API_KEY` and optionally `OPENAI_MODEL` in the server environment for opt-in AI recommendations. Without a key, recommendations use local ranking. Live provider calls may incur charges.

## Demo workflow

- Open a property to calculate costs, request a visit or send a message.
- Open the student dashboard for visits, messages and profile preferences.
- Under My profile, switch Account type to Property owner to view the owner dashboard, manage listings and respond to visits.
- Shared listings, visits, messages and activity refresh approximately every five seconds.

## Scope

This is a **sample-data project demo**. Account types and profiles are local preferences, and shared demo records are visible to participants. Do not enter real student information. Real account integration and private user-specific data handling remain incomplete.

The local Node server stores shared demo data in `data/stayfinder.sqlite` (override with `STAYFINDER_DB`). The Vercel build uses browser-local storage instead. Property photos are bundled in `public/images`.

## Layout

- `src/app.jsx` contains the UI, `src/core.js` the shared logic and `src/styles.css` the styles.
- `server/index.js` runs the local server and `server/services.js` contains its services.
- `tests.js` contains the test suite.
- `vercel.json` configures the browser demo deployment.

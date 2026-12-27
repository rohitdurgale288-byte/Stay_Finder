# StayFinder

A responsive student housing demo built with React, React Router, Tailwind CSS, Vite and Lucide. It includes property discovery, maps, comparison, dashboards and shared demo services backed by SQLite.

## Preview

![StayFinder homepage](docs/screenshots/home.jpg)

| Property details | Student dashboard |
| --- | --- |
| ![Property details](docs/screenshots/property.jpg) | ![Student dashboard](docs/screenshots/dashboard.jpg) |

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

## Run with Docker

```sh
docker compose up --build
```

Open http://127.0.0.1:3000. The named volume retains the SQLite database across container restarts.

## Optional integrations

Set `VITE_GOOGLE_MAPS_API_KEY` and optionally `VITE_GOOGLE_MAP_ID` in `.env.local` before building for maps and nearby search. For Docker builds, supply these variables to Compose with `docker compose --env-file .env.local up --build`.

Set `OPENAI_API_KEY` and optionally `OPENAI_MODEL` in the server environment for opt-in AI recommendations. Without a key, recommendations use local ranking. Live provider calls may incur charges.

## Demo workflow

- Open a property to calculate costs, request a visit or send a message.
- Open the student dashboard for visits, messages and profile preferences.
- Under My profile, switch Account type to Property owner to view the owner dashboard, manage listings and respond to visits.
- Shared listings, visits, messages and activity refresh approximately every five seconds.

## Scope

This is a **sample-data project demo**. Account types and profiles are local preferences, and shared demo records are visible to participants. Do not enter real student information. Real account integration and private user-specific data handling remain incomplete.

See [Shared services](SHARED_SERVICES.md) and [Phase 3 notes](PHASE3.md) for additional context. Property photos are bundled in `public/images`.

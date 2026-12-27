# Shared demo services

The app now uses SQLite for listings, visit requests, messages, enquiries and activity. Changes refresh across clients approximately every five seconds. The database is created at `data/stayfinder.sqlite` unless `STAYFINDER_DB` is set.

## Run locally

~~~sh
npm install
npm run build
npm start
~~~

Open the local URL printed by the server, normally http://127.0.0.1:3000. The development server also connects to the same database. Use `PORT` to change the local port.

Optional AI matching uses `OPENAI_API_KEY` and `OPENAI_MODEL` from the server environment or `.env.local`. Without a key, local ranking remains available. Live AI calls may incur charges.

## Current limitations

This is a shared demonstration. Account types and profiles remain local preferences. Shared messages, enquiries and bookings are visible in the shared demo service, so use sample information only. Existing browser-only listings and conversations are not migrated automatically. Real account integration and private, user-specific data handling remain incomplete. Do not use this demo for real student data.

Device location depends on browser permission and a secure browser context. The map page also offers address search and an optional approximate-area lookup when detection fails.

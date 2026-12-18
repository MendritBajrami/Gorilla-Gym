# Gorilla Gym

A bilingual (Albanian / English) mobile-first website for Gorilla Gym in Fushë Kosovë, built with Next.js App Router, TypeScript, and CSS. Prices, opening hours, contact details, FAQ content, and the protein bar offer are centralized in `lib/data.ts`.

## Run locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

## Validate and build

```bash
npm run typecheck
npm run lint
npm run build
```

## Images

The current `public/images/` assets are locally stored crops from the Gorilla Gym photos supplied with this project. Replace them with approved, full-resolution gym photographs using the same filenames (`gym-hero.jpg`, `gym-weights.jpg`, `gym-cardio.jpg`, `gym-training.jpg`, `gym-social.jpg`, `community.jpg`) to retain the existing responsive Next Image layout. Images below the hero are lazy loaded.

## Booking and Neon

The booking form validates the name and phone, opens a prefilled WhatsApp message, and sends a best-effort request to `/api/leads`. The site and WhatsApp booking work without a database. To persist enquiries:

1. Create a Neon Postgres project and copy its pooled connection string.
2. Run `db/schema.sql` in the Neon SQL Editor.
3. Set `DATABASE_URL` to the connection string in local `.env.local` and in Vercel project settings (Production and Preview as appropriate).

The API validates and bounds submitted fields before inserting parameterized values into `leads`. If Neon is unavailable, the WhatsApp flow still proceeds.

## Deploy to Vercel

1. Push this project to a Git provider and import it from the Vercel dashboard, or use the Vercel CLI.
2. Keep the default Next.js framework preset and build command (`npm run build`).
3. Set `DATABASE_URL` in Vercel if Neon lead storage is enabled.
4. Deploy, then check the production URL on phone and desktop. The app does not require an API key for its bilingual local gym assistant.

## Business data and support

The floating assistant uses local rules and the facts in `lib/data.ts`; when a membership policy or other fact is unknown, it routes visitors to WhatsApp instead of guessing. The location map uses an embedded Google Maps query for Fushë Kosovë. The exact street address was not provided, so the map is centered on the town.

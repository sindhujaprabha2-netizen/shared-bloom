# Shared Bloom

A cozy, interactive low-poly garden built with React, TypeScript, Vite, Three.js and React Three Fiber.

## Run locally

1. Install Node.js 20 or newer.
2. In this folder run `npm install`.
3. Run `npm run dev` and open the local URL printed by Vite.
4. Create a production build with `npm run build`.

## Included

- Procedural Three.js floating island, low-poly flowers and garden decor.
- Isometric orbit camera, day/night presets and weather ambience.
- Flower/decor selection, tap-to-place contribution flow, color selection, rotation and grid snapping.
- Guestbook drawer, search, item inspection, watering/growth stages and reactions.
- Session remembered contributor name, daily watering limit, localStorage garden persistence.
- Owner mode (`bloom123`, or `?admin=bloom123`), friend-additions lock, item move/rotate/delete controls.
- Share URL, postcard PNG export, and chronological time-lapse mode.
- Responsive desktop and mobile layout.

## Important deployment note

This version uses browser `localStorage` by design. That means garden data persists in the same browser/device and the Share button copies the URL, but visitors on other devices do **not** see each other's contributions yet. For true shared gardens, connect the `gardenService` adapter in `src/lib/gardenService.ts` to a hosted Supabase database and Realtime channel, then deploy the built site to a static host. The adapter is isolated so UI and 3D components do not need to be rewritten.

## Owner access

Default passcode: `bloom123`. Change this before public deployment. Client-side passcodes are a convenience lock, not secure authentication.

## Supabase shared-garden setup

The app now supports a Supabase-backed shared garden. Without environment variables it keeps using browser-local storage; with Supabase configured, contributions and reactions are stored centrally and realtime changes are broadcast to other visitors.

1. Create a Supabase project at https://supabase.com/dashboard.
2. In the Supabase SQL Editor, run `supabase/migrations/202612080001_shared_bloom.sql`.
3. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the project's publishable/anon key; never use a service-role key in the browser).
4. Install dependencies with `npm install`, then run `npm run dev`.
5. For hosting, add the same two `VITE_` variables to the hosting provider's build environment and deploy the Vite app.

Security notes: the public visitor role can read the garden and add contributions while the garden is unlocked. Watering and reactions are restricted to database RPCs. Secure owner sign-in and owner-only settings/deletion are not yet wired; the old local demo owner passcode is intentionally not used against the live database. Configure Supabase Auth and owner-only policies before enabling remote admin controls. Anonymous public contributions are subject to the SQL validation constraints but do not require visitor accounts.

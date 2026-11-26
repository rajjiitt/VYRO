# VYRO

A monochrome personal operating system for plans, habits, and focus — built with React, Vite, and Supabase.

**Live site:** https://vyro-dev.vercel.app

## What Vercel is

Vercel is a cloud platform for deploying front-end websites and web apps. You connect a project, point it at a build command, and Vercel builds the app on every push and serves the result from a global CDN with automatic HTTPS, preview URLs for every deployment, and instant rollbacks. It is made by the team behind Next.js, but it deploys any static or server-rendered site — including plain Vite apps.

## How VYRO uses Vercel

VYRO is a static single-page app. Vercel runs `vite build`, which bundles the React source into plain HTML, CSS, and JavaScript in the `dist/` folder, then serves that folder from its CDN.

- **Framework preset:** Vite
- **Build command:** `npm run build` (`vite build`)
- **Output directory:** `dist`
- **Environment variables:** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, added in the Vercel project settings so the built app can talk to Supabase
- **Server code:** none — all logic runs in the browser, so no serverless functions are needed

Every deployment is immutable: each one gets its own URL, and the production alias (https://vyro-dev.vercel.app) points at the current production build. Only the Supabase anon/publishable key is used client-side; the service-role key never leaves Supabase.

## How this deployment was created

1. The VYRO app was linked to a Vercel project called **vyro** using the Vercel CLI (`vercel link`), which stores the project IDs in `.vercel/project.json`:
   - Project ID: `prj_oeyYq6hxy6zO8VSjfwkTAwcDFL12`
   - Team/org ID: `team_CDCuoe69Toa0Tgii8YdDHnnm`
2. Vercel was set to the Vite preset with `dist` as its output, so it builds and serves the compiled site.
3. `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` were added as environment variables in the Vercel dashboard (these are injected at build time).
4. A production deployment was created (`vercel --prod`), which produced the live URL above. `.vercel/` and `.env` are git-ignored, so project links and secrets are never committed.

## Run locally

```bash
npm install
```

Create a `.env` file next to `package.json`:

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
```

Then run the app and the database setup SQL in `supabase/`:

```bash
npm run dev
```

`npm run dev` serves the app at http://localhost:5173. Never put the Supabase `service_role` key in a Vite/browser app, and never commit your `.env` file.

# Architect Hub

A study site for architecture: building analyses, architect and studio profiles, a timeline of movements, a year-by-year review since 2020, and a live news feed.

Built with Next.js (App Router). No database and no environment variables.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## What's where

| Path | Contents |
| --- | --- |
| `data/buildings.js` | Building analyses: facts, summary, `sections` (Context, Concept, Structure and materials, Experience, Legacy and critique), `look` (what to look for) and `lessons`. `deep: true` marks the longest ones (Sydney Opera House, Azabudai Hills). |
| `data/architects.js` | The 30 architects and studios. `works[].b` links a work to its analysis. |
| `data/extras.js` | Movements, news feeds, yearly calendar (plus tracks, glossary and reading list, currently not shown). |
| `data/years.js` | Year-by-year analysis shown on `/latest`. |
| `proxy.js`, `lib/auth.js`, `app/login` | Shared-password gate. Set `SITE_PASSWORD` in the environment (Vercel project settings, `.env.local` for development). Without it nobody can get in. |
| `data/images.json` | Generated. Photo URLs resolved from Wikipedia; do not edit by hand. |
| `data/gallery.json` | Generated. Several photographs per entry with captions, credits and licences. |
| `models/` | Walkable 3D study models (three.js). `kit.js` is the modelling kit, `engine.js` the viewer, one file per building. |
| `lib/feeds.js` | Fetches and parses the RSS/Atom feeds, and tags stories that mention someone in the hub. |
| `lib/study.js` | Study progress, saved items and notes, kept in the browser's `localStorage`. |
| `app/` | Pages: `/buildings`, `/architects`, `/movements`, `/latest`, `/login`. |

## Adding content

Add an entry to `data/buildings.js` or `data/architects.js` following the existing shape, then run:

```bash
npm run images                       # lead photo for every entry
npm run gallery                      # photo galleries for every entry (slow: Wikipedia rate-limits)
npm run gallery -- b:villa-savoye    # or only the entries you changed
```

Photos come from the entry's Wikipedia article (`wiki`, or `page` if set) and optionally a Wikimedia Commons category (`commons`). Only files hosted on Commons are kept, each with its author and licence; entries without one show a typographic placeholder.

## 3D models

Five buildings have a study model: Sydney Opera House, Azabudai Hills, Barcelona Pavilion, Church of the Light and the Pantheon. They are schematic, built in code from approximate dimensions, not surveys.

To add one, create `models/<name>.js` exporting `build(k)`, register it in `models/index.js` and `models/list.js`, and it appears on that building's page. A model returns:

- `radius` (metres, sizes the camera and shadows) and `speed` (walking speed)
- `lighting` overrides (sun direction, intensities, sky colours)
- `views`: named viewpoints, each `orbit` or `walk`, with a note explaining what to look at
- optional `toggles` (objects to show or hide) and `heightAt(x, z)` for terrain

Geometry added with `walk: true` can be walked on; anything added without `solid: false` blocks movement. Append `?view=2` to a building URL to open a given viewpoint.

## News

`/latest`, the home page and architect pages share one cached feed fetch that refreshes at most every 15 minutes (ISR). A feed that fails or times out is skipped and named on the page. To change the sources, edit `feeds` in `data/extras.js`; to change how names are matched in headlines, edit `ALIASES` in `lib/feeds.js`.

## Deploy

Import the repository at vercel.com/new. Next.js is detected automatically and no settings are needed. Every push to `main` then deploys to production, and other branches get preview URLs.

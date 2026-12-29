# Architect Hub

A study site for architecture: building analyses, architect and studio profiles, a timeline of movements, study tracks with progress tracking, and a live news feed.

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
| `data/buildings.js` | Building analyses. `deep: true` marks the long-form ones (Sydney Opera House, Azabudai Hills). |
| `data/architects.js` | The 30 architects and studios. `works[].b` links a work to its analysis. |
| `data/extras.js` | Movements, study tracks, glossary, reading list, news feeds, yearly calendar. |
| `data/images.json` | Generated. Photo URLs resolved from Wikipedia; do not edit by hand. |
| `lib/feeds.js` | Fetches and parses the RSS/Atom feeds, and tags stories that mention someone in the hub. |
| `lib/study.js` | Study progress, saved items and notes, kept in the browser's `localStorage`. |
| `app/` | Pages: `/buildings`, `/architects`, `/movements`, `/latest`, `/study`. |

## Adding content

Add an entry to `data/buildings.js` or `data/architects.js` following the existing shape, then run:

```bash
npm run images
```

This looks up the lead photo of each entry's `wiki` page title and rewrites `data/images.json`. Only files hosted on Wikimedia Commons are kept; entries without one show a typographic placeholder. Set `wiki: null` to skip the lookup.

## News

`/latest`, the home page and architect pages share one cached feed fetch that refreshes at most every 15 minutes (ISR). A feed that fails or times out is skipped and named on the page. To change the sources, edit `feeds` in `data/extras.js`; to change how names are matched in headlines, edit `ALIASES` in `lib/feeds.js`.

## Deploy

Import the repository at vercel.com/new. Next.js is detected automatically and no settings are needed. Every push to `main` then deploys to production, and other branches get preview URLs.

# Studia

**A local-first, offline study workspace for students.** Organize courses, readings and links, plan your week, review with spaced repetition, and track your streak — no account, no server, everything stays in your browser.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![PWA](https://img.shields.io/badge/PWA-offline--first-5a0fc8)](public/manifest.webmanifest)
[![React 18](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)](https://react.dev)
[![Vite 5](https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white)](https://vite.dev)
[![Bun](https://img.shields.io/badge/Bun-1.4-f9f1e1?logo=bun&logoColor=black)](https://bun.sh)

**Live demo:** https://shabirkhan-dev.github.io/studia/

## What it does

- **Offline-first PWA** — installs on iOS, Android and desktop; the service worker caches the app shell and IndexedDB stores PDFs, slides, images and audio locally.
- **Library** — courses and resources with covers, tags, progress, checklists, notes and an inspector pane.
- **Weekly schedule** — live calendar weeks with click or drag-to-create study blocks, drag to move between days/times, edge-drag to resize, keyboard nudging (arrows), resource picker and undo. Touch-friendly: drag from a block's grip or edges, tap to edit, with a now-line and side-by-side lanes for overlapping blocks.
- **Spaced repetition** — real SM-2 scheduling with a due queue in Sora Flashcards.
- **Focus & analytics** — focus timer, session logging, consecutive-day streak and exam countdowns.
- **Studio tools** — Atlas citations, Nova planner and Sora flashcards grounded in your own resources.
- **Bilingual and themed** — English, Urdu, Arabic, German, Spanish and French with LTR/RTL support, light and dark themes, and a customizable student profile.

## Quick start

Requires [Bun](https://bun.sh) 1.4+.

```bash
bun install
bun run dev      # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `bun run dev` | Start the Vite dev server |
| `bun run build` | Build the static bundle to `dist/` |
| `bun run preview` | Preview the production build |
| `bun test` | Run unit tests (SM-2, citations, importers, dates) |
| `bun fmt` / `bun run fmt:check` | Format / check formatting |
| `bun lint` / `bun run lint:fix` | Lint / lint with fixes |

## Project structure

```
src/
├── app/          # shell: layout, providers, routing, PWA registration
├── features/     # analytics, assistant, backup, focus, library,
│                 # notes, schedule, studio (each with components/ + utils/)
└── shared/       # components, data, styles, assets, utils
public/           # manifest, service worker, icons
```

Feature-sliced and kebab-case throughout; unit tests sit next to the utilities they cover.

## Data and privacy

There is no backend and no telemetry. Courses, resources, notes and files live in `localStorage` and IndexedDB on the device, and exports/imports are handled by the backup feature. Clearing site data removes everything, so use **Backup** before switching browsers.

The only third-party request on first load is Google Fonts; the service worker caches the responses afterwards.

## Deploy

`vite.config.js` uses `base: './'`, so the `dist/` output works on any static host — GitHub Pages, Cloudflare Pages, Netlify or Vercel — without path configuration.

```bash
bun run build
# upload dist/
```

The live demo is deployed from the `gh-pages` branch (static `dist/` output, served by GitHub Pages). Rebuild, then push the new `dist/` to that branch to update it. Switching to an Actions workflow later makes this automatic on every push to `main`.

## License

MIT © Studia Contributors — see [LICENSE](LICENSE).

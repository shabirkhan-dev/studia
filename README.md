# Studia — Local-First Offline Student Resource Manager (PWA)

Open-source, 100% offline-first student resource manager built with **React + Vite + Bun**, structured with **feature-based slicing** and **kebab-case** naming. Installable on iOS, Android, and desktop as a Progressive Web App (PWA) with Service Worker caching and IndexedDB local file storage.

## Quick Start (Bun)

```bash
bun install
bun run dev
```

Tooling & production build:

```bash
bun fmt          # Format code
bun lint         # Lint with built-in React/Hooks rules
bun test         # Run unit tests (SM-2, citations, BibTeX, dates/streaks)
bun run build    # Output static bundle to dist/ (ready for GitHub Pages)
```

## Key Capabilities

- **100% Offline-First PWA**: Service Worker (`public/sw.js`) + Web App Manifest (`public/manifest.webmanifest`) + IndexedDB binary storage for PDFs, slides, images, and audio.
- **Dynamic Weekly Schedule**: Live calendar weeks with Previous / Today / Next navigation, click-to-create and click-to-edit study blocks, resource picker, and Undo deletion.
- **SM-2 Spaced Repetition**: Real due-queue filtering (`Due` / `All` toggle) in Sora Flashcards.
- **Live Analytics, Streak & Focus Timer**: Course-aware study session logging with real timestamps, live consecutive-day streak counter, and dynamic exam countdowns.
- **Bilingual LTR / RTL & Light / Dark Themes**: Instant switching between English, Urdu, Arabic, German, Spanish, and French, plus customizable student profile and academic terms.

## Deploy to GitHub Pages

`vite.config.js` is configured with `base: './'`, so you can deploy `dist/` directly to GitHub Pages, Cloudflare Pages, Netlify, or Vercel without extra path config.

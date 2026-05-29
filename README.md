# USFA Leaderboard

Public-facing leaderboard for USFA-sanctioned competitions. Single unified ranking that aggregates points across **individual and team comps** so each athlete has one rating and one total. Designed to be embedded on myusfa.com.

Built with Vite + React + TypeScript. Deployed to GitHub Pages.

## What you can do

- **Search** for any athlete by name (instant, fuzzy on accents/emojis)
- **Filter** by Division (2.0–6.5 floor-rating buckets) and Gender
- **Click an athlete row** to open a modal with their current rating, comp count, and per-comp breakdown (which counted as Individual vs Team)
- Rank 1 is gold-accented per division

## Local development

```bash
npm install
npm run dev          # http://localhost:5173/usfa-leaderboard/
npm run build        # outputs to dist/
npm run preview      # serves the production build locally
```

## Data source

The app loads `public/data/unified.csv` — the same `results_unified.csv` produced by the scraper repo's `build_unified.mjs`. The file is bundled into the build.

### Refreshing the embedded snapshot

After running new scrapes in the scraper repo, copy the latest unified CSV into this app:

```bash
cp /Users/lokeshvishvakarma/Development/USFA/code/results_unified.csv ./public/data/unified.csv
npm run deploy   # rebuild + redeploy
```

### Switching to live Google Sheets (later)

When you're ready for the leaderboard to read live data instead of a bundled snapshot:

1. In the Google Sheet, **publish the `Unified` tab as CSV**: File → Share → Publish to web → pick the `Unified` tab → CSV → Publish. Copy the URL it gives you.
2. In `src/data/loader.ts`, change `UNIFIED_URL` from the bundled path to that public URL.
3. Redeploy.

The CSV format is identical — the loader doesn't care where it comes from.

## Deploying to GitHub Pages

The `homepage` field in `package.json` is set to `https://Lokesh-Vish05.github.io/usfa-leaderboard` and the Vite `base` is `/usfa-leaderboard/`. If you rename the repo, update both.

### One-time setup

1. **Create the GitHub repo** (under your account: `Lokesh-Vish05`):
   - Go to https://github.com/new
   - Repository name: `usfa-leaderboard`
   - Public (required for GitHub Pages on the free tier)
   - Don't initialize with README/license — we already have files locally
   - Create

2. **Push this code**:
   ```bash
   cd /Users/lokeshvishvakarma/Development/USFA/usfa-leaderboard
   git init
   git add .
   git commit -m "Initial commit: USFA leaderboard"
   git branch -M main
   git remote add origin https://github.com/Lokesh-Vish05/usfa-leaderboard.git
   git push -u origin main
   ```

3. **Deploy**:
   ```bash
   npm run deploy
   ```
   This runs `npm run build` then `gh-pages -d dist`, which:
   - builds the production bundle into `dist/`
   - pushes `dist/` to a `gh-pages` branch on the remote (creating it the first time)

4. **Enable Pages in the repo**:
   - GitHub repo → **Settings** → **Pages** (in the left sidebar)
   - Under **Build and deployment**:
     - **Source**: Deploy from a branch
     - **Branch**: `gh-pages` / `/ (root)` → Save
   - Wait ~30 seconds for GitHub to publish. Your site will be live at:
     https://Lokesh-Vish05.github.io/usfa-leaderboard/

### Subsequent deploys

After any code or data change:

```bash
git add . && git commit -m "..." && git push   # commit to main
npm run deploy                                  # publish to gh-pages
```

`npm run deploy` is the only step that updates what GitHub Pages serves. Pushing to `main` keeps your source history but doesn't redeploy.

### Embedding on myusfa.com

Once Pages is live, embed in an iframe:

```html
<iframe
  src="https://Lokesh-Vish05.github.io/usfa-leaderboard/"
  style="width: 100%; height: 1200px; border: 0;"
  title="USFA Leaderboard">
</iframe>
```

The site is responsive — the iframe can be narrower without breaking layout.

## Project structure

```
usfa-leaderboard/
├── public/
│   └── data/
│       └── unified.csv          # Snapshot of results_unified.csv from the scraper
├── src/
│   ├── components/
│   │   ├── SearchBar.tsx        # Top-of-page name search w/ keyboard nav
│   │   ├── FilterBar.tsx        # Division + Gender chips
│   │   ├── Leaderboard.tsx      # Filtered, re-ranked table
│   │   └── AthleteModal.tsx     # Per-athlete stats + comp breakdown
│   ├── data/
│   │   └── loader.ts            # CSV fetch + parse + per-athlete aggregation
│   ├── types.ts                 # Athlete, CompEntry, Division
│   ├── App.tsx                  # Composes everything
│   ├── App.css                  # All styles (dark theme, red accent)
│   └── main.tsx                 # React entry
├── index.html
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## Tech notes

- **No CSS framework** — plain CSS with custom properties. Theme is set in `:root` at the top of `App.css`; tweak `--accent`, `--gold`, `--bg`, etc. to retheme.
- **No router** — single-page leaderboard with a modal that's controlled by `selectedAthleteId` state.
- **No state library** — the entire app's state is `useState` in `App.tsx` (a few hundred athletes is well under React's render budget).
- **Aggregation happens on the client** — the unified CSV is the per-comp row list; the loader groups by `(normalizedName, gender)` to derive totals. This matches what `sync_sheets.py`'s `build_athlete_leaderboard()` does on the server side, so the numbers always agree.

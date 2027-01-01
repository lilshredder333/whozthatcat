# whozthatcat

A tiny cat-parent recognition game. Upload a photo of your cat, give them a name, and try to spot them in five rounds of six-cat lineups.

## Stack
- React + TypeScript + Vite
- TheCatAPI for random distractor cat photos
- GitHub Actions + GitHub Pages

## Run locally

```bash
npm install
npm run dev
```

Production build: `npm run build` (output: `dist/`).

## Deploy
The workflow in `.github/workflows/deploy.yml` builds and deploys `dist/` whenever `main` is updated. In **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**.

## Similarity matching
Each round downloads a pool of candidate cat photos from TheCatAPI and analyses them locally in the browser. A lightweight image descriptor compares colour distribution and coarse spatial patterns, then selects distractors with progressively closer visual matches over five rounds. No image is uploaded for analysis.

This is a deliberately lightweight visual heuristic, not a trained AI model and not individual-cat recognition. It can match coat colours and broad patterns, but it cannot reliably identify facial identity, markings at fine detail, or the same cat across different poses and lighting. Some candidate images may fail browser-side analysis if their host blocks cross-origin access.

<!-- Trigger Pages deployment -->

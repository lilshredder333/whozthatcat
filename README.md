# whozthatcat

A tiny cat-parent recognition game. Upload a photo of your cat, give them a name, and try to spot them in five rounds of six-cat lineups.

## Stack
- React + TypeScript + Vite
- Wikimedia Commons for public cat-photo thumbnails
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
Each round retrieves a pool of public cat-photo thumbnails from Wikimedia Commons and analyses them locally in the browser. A lightweight image descriptor compares colour distribution and coarse spatial patterns, then selects distractors with progressively closer visual matches over five rounds. No image is uploaded for analysis.

This is a deliberately lightweight visual heuristic, not a trained AI model and not individual-cat recognition. It can match coat colours and broad patterns, but it cannot reliably identify facial identity, markings at fine detail, or the same cat across different poses and lighting. Candidate thumbnails are sourced from Wikimedia Commons to support browser-side canvas analysis through CORS.

<!-- Trigger Pages deployment -->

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

## Privacy and limitations
The uploaded photo is previewed locally and is never sent to TheCatAPI. The API is only used to retrieve random distractor photos. This is a visual recognition quiz, not biometric cat identification or an AI similarity model. The uploaded photo itself is included as the correct answer in each lineup.

<!-- Trigger Pages deployment -->

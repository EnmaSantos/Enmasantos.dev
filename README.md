# Enmanuel De Los Santos — portfolio

[enmasantos.dev](https://enmasantos.dev/) is a React and TypeScript site built with Vite. The homepage and the four case studies under `/work/` have separate HTML entry points, so GitHub Pages can serve each link directly.

## Development

Use Node.js 24.

```bash
npm ci
npm run dev
```

## Verification

```bash
npm run lint
npm run build
npm install --no-save --ignore-scripts playwright@1.56.1
node tests/browser.mjs
```

The browser suite uses installed Google Chrome and starts its own Vite preview on port 4173. It checks the built site at multiple widths, follows internal links, exercises keyboard navigation, opens a fictional CoachLens record, and tests the report tabs, chart resizing, explorer and legend. Branch pushes and pull requests to `main` run these checks in GitHub Actions.

Pushes to `main` trigger `.github/workflows/deploy.yml`, which publishes `dist/` to GitHub Pages. The domain is set in `public/CNAME`.

## Content maintenance

- Edit the biography and employment history in `src/App.tsx`. Project descriptions, case studies, links and contact details are in `src/projects.ts`. Keep page metadata in `index.html` and `work/*/index.html` in sync.
- Replace `public/Enmanuel_De_Los_Santos_Resume.pdf` with the approved PDF when updating the résumé. The preview, open and download links all use that file. Check the contact address in the PDF and on the site.
- Run `node scripts/capture.mjs` with Playwright and Chrome to update the CoachLens and VibeMatch screenshots in `public/project-media/`. It uses a fictional local student and the public VibeMatch landing page. The earlier VibeMatch design frames live separately in `public/case-studies/vibematch/`.
- The CoachLens demo in `public/coachlens-demo/` comes from the public demo directory, with a link back to the case study. Use fictional records only.
- The interactive F1 report at `public/f1-2026/index.html` bundles its data and Plotly. Keep the portfolio navigation, responsive chart handling and keyboard controls when updating the report. The homepage chart in `src/Work.tsx` uses the same points gap.
- See [CONTENT_EVIDENCE.md](CONTENT_EVIDENCE.md) for the source revisions and the scope of each claim.

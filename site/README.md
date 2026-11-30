# Ordexa website

The public landing page: what Ordexa does, an interactive demo of the five judge sample inputs (real recorded
outputs from Ordexa, in `src/data/demo.json`), and the Windows download.

Next.js (static export) · Tailwind CSS · Motion (Framer Motion) · Lenis smooth scroll.

```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # static site in out/
```

Deployed to GitHub Pages by `.github/workflows/pages.yml` on every push to `main` that changes `site/`
(`NEXT_PUBLIC_BASE_PATH=/Ordexa_AIprod`). The Download button points at the latest GitHub Release asset
`OrdexaERP-Laptop-Setup.exe` (see `docs/LAPTOP_EDITION.md`).

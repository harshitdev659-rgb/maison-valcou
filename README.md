# Maison Valcou — Interactive 3D Horology Showcase

Award-grade luxury timepiece showcase built with React Three Fiber, Three.js, Lenis, TypeScript, and Tailwind CSS.

## Quick Start

```bash
npm install
npm run dev       # Start local dev server
npm run lint      # ESLint + strict type rules
npm run build     # TypeScript check + Vite production bundle
```

Append `?cinematic` to the URL (e.g. `https://maison-valcou.vercel.app/?cinematic`) or press **F** on desktop to enter the 22-second automatic 9:16-ready Film Mode tour.

---

## Re-Skinning via `src/data/siteConfig.ts` Only

All brand identity, navigation labels, copy, chapter titles, watch editions, live materials presets, pricing, concierge address, and `?cinematic` captions live in one typed file:

- [`src/data/siteConfig.ts`](src/data/siteConfig.ts)

To re-skin this showcase for another luxury maison or watch line without editing React or Three.js components:

1. **Brand & Atelier Info** — Update `brand.name`, `brand.city`, `contact.atelierAddress`, `contact.atelierHours`, and `footer.note`.
2. **Hero & Narrative Copy** — Edit `hero.*`, `craftsmanship.*` (macro step titles, descriptions, and camera focus offsets), `anatomy.*`, and `wayfinding.chapters`.
3. **Timepieces, Finishes & Themes** — Edit any watch inside `watches[]`:
   - `name`, `reference`, `caliber`, `diameter`, `powerReserve`, `price`, `description`
   - `archetype` (`'dress' | 'skeleton' | 'gmt'`)
   - `theme` (`giantWord`, backdrop hex `bgColor`, `accentColor`)
   - `variants[]` (`caseColor`, `caseMetalness`, `caseRoughness`, `dialColor`, `accentColor`, `strapColor`, `strapType`)
4. **Colors & Typography** — Update CSS palette tokens in [`src/styles/tokens.css`](src/styles/tokens.css) and `<title>` / Open Graph metadata in [`index.html`](index.html).
5. **Social Card & Favicon** — Replace [`public/og-preview.png`](public/og-preview.png) (`1200×630`) and [`public/favicon.svg`](public/favicon.svg).

Physical millimeter dimensions (case profile, lug curvature, crystal dome, hands, indices, strap loop, GMT bezel) live cleanly in [`src/data/watchSpecs.ts`](src/data/watchSpecs.ts).

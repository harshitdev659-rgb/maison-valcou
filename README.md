# Maison Valcou — Haute Horlogerie Genève

An editorial, WebGL-driven luxury mechanical watch showcase built with **Vite, React, TypeScript, Three.js (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), GSAP + ScrollTrigger, Lenis, and Tailwind CSS**.

> Concept demo — fictional horological showcase.

## Key Features
- **Procedural 3D Timepieces**: Built modularly in `src/three/models/parts/` (`WatchCase`, `WatchBezel`, `WatchCrown`, `WatchDial`, `WatchMovement`, `WatchHands`, `WatchCrystal`, `WatchStrap`) with real-time `Date()` hands and mouse-reactive tilt.
- **Scroll-Choreographed Exploded View**: Smooth axial separation of 6 watch layers synchronized with technical callouts.
- **3 Hero Models & Curated Variants**: *Valcou Régulateur 38*, *Valcou Squelette 09*, and *Valcou Méridien GMT*, each with 3 case/dial/strap material variants.
- **Custom GLSL Shader**: Liquid burnished-copper & racing-green alloy study (`src/three/shaders/liquidCopper.glsl.ts`).
- **Adaptive Performance**: Reflective glass fallback on mobile/low-power devices, clamped DPR, and an automatic `FpsGuard` that steps down effects if frame rate drops.
- **Instagram 9:16 `?cinematic` Mode**: Append `?cinematic` to the URL to hide UI/cursor/scrollbars and play a 25-second loopable camera & assembly sequence.

## Re-Skinning for Clients
All brand copy, collections, watch references, variant colors, testimonials, and contact details live in [`src/data/siteConfig.ts`](src/data/siteConfig.ts), and palette/typography tokens live in [`src/styles/tokens.css`](src/styles/tokens.css).

## Commands
```bash
npm install
npm run dev
npm run lint
npm run build
npm run preview
```

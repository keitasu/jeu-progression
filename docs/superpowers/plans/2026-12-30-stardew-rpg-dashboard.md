# Stardew-Grade Pixel RPG Progress Mirror — Implementation Plan

**Goal:** Build Abderrahim's local React + TypeScript + Vite + Tailwind Stardew-style RPG Progress Mirror powered live by `jeu.mjs` and 10 bespoke Nano Banana pixel-art assets.

**Architecture:** `jeu.mjs` stays the pure shared calculation core (CLI-guarded) exporting `buildProgressionState()` with `.commit-cache.json` fallback. A Vite plugin serves `/api/state` and broadcasts live HMR updates on JSON/CSV edits. Ten bespoke 16-bit pixel-art PNGs (chroma-keyed to clean transparency) render inside a cohesive wooden/parchment 4-tab React UI.

**Tech Stack:** Node.js 20+, React 18, TypeScript, Vite 5, Tailwind CSS 3, Lucide Icons, Nano Banana (`image-generator`).

**Spec:** `docs/superpowers/specs/2026-12-30-stardew-rpg-dashboard-design.md`

## Tasks
- [ ] **Task 1:** Update `.gitignore` and refactor `jeu.mjs` (CLI guard, `buildProgressionState()`, `.commit-cache.json`, `semaines`, `flashcards`, `exams`, `xpRules`, `sources`, `nextHit`, expanded unit tests).
- [ ] **Task 2:** Generate all 10 cohesive 16-bit Stardew pixel-art PNGs via `image-generator` (`bg-day`, `bg-night`, `hero-tier-1..4`, `boss-cadenas/ogre/hydre/recruteur`), key sprite backgrounds to true transparent PNGs, and visually verify via `read_file`.
- [ ] **Task 3:** Scaffold `app/` (React + TypeScript + Vite + Tailwind + custom Vite `/api/state` watcher plugin + `npm install`).
- [ ] **Task 4:** Build Stardew pixel-bevel components (`PixelFrame`, `ArenaStage`, `NextHitBanner`, `QuestsTab`, `SkillsTab`, `BossRoadmapTab`, `EconomyTab`, `App.tsx`, `useProgression.ts`).
- [ ] **Task 5:** Add smart `Open RPG Dashboard.cmd` launcher, run `node jeu.mjs --test`, `tsc --noEmit`, `npm run build`, verify live `/api/state`, commit cleanly on `personal` under `keitasu`, and push to `origin/personal`.

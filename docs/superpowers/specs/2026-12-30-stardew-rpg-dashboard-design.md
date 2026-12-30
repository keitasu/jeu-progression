# Design Spec — Keitasu's Stardew-Grade Pixel RPG Progress Mirror

**Date:** 2026-12-30  
**Owner:** Abderrahim (`keitasu`)  
**Repo / Branch:** `E:\personal-workspace\candidatures\jeu-progression` (branch `personal`; `main` stays untouched for upstream PRs to `zaktaka/jeu-progression`)  
**Status:** Draft — pending user approval

---

## 1. Intent & Why

Abderrahim wants a daily engineering-progress mirror that stops feeling like a plain static webpage and instead evokes the cozy, high-craft pixel-art charm of **Stardew Valley**—small, expressive pixel characters and bosses framed in clean wooden/parchment game menus.

Crucially, **this is NOT a playable mini-game or clicker.** Its purpose is psychological and visual:
1. **Identity Mirror:** Abderrahim sees *himself* in the Hero character (`Keitasu`), whose pixel art visually evolves across real level tiers as his engineering competence grows.
2. **Real-Stakes Bosses:** Pixel-art bosses represent real upcoming hurdles—code reviews, closed-book exams, SQL/system drills, and mock interviews—reminding him daily what he is training to defeat.
3. **Transparent Motivation ("Hook the Mind Into Doing the Hard Work"):** Every XP rule, level threshold, domain gap, Boss HP reduction, and upcoming unlock is visible at a glance so opening the app triggers immediate clarity and desire to grind real work (OptiCare commits, job applications, spaced-repetition drills, and exams).

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **High-craft pixel-art aesthetic:** Cohesive, bespoke generated pixel-art sprites and backdrops (crisp `image-rendering: pixelated`), clean Stardew-style beveled wooden/parchment UI chrome, and a Cozy Day / Campfire Night theme toggle.
- **Visual Hero Evolution:** 4 distinct pixel-art evolution tiers for `Keitasu` (Lv. 1–2, Lv. 3–4, Lv. 5–7, Lv. 8+), with future tiers teased as locked silhouettes showing exact XP/level requirements.
- **Live Data Sync:** React app reads real state directly from the existing `jeu.mjs` calculation engine (`quetes.json`, `xp.json`, `drills.json`, `flashcards.json`, `F:/CDI/OptiCare` Git commits, and `E:/personal-workspace/candidatures/suivi.csv` sent applications) and **auto-updates live** whenever Coach edits any JSON/CSV file.
- **Transparent XP Economy & "What If" Preview:** Clear breakdown of all XP sources, exact distance to the next level/unlock, a **"Next Boss Hit"** action spotlight, and a read-only interactive **XP Simulator** ("what happens if I complete Quest X + 3 commits today?").
- **Clean 4-Tab Game Menu:** `Today & Quests`, `Skills & Evolution`, `Boss Roadmap & Exams`, and `XP Economy & Loot`.
- **Single-click Windows launch:** `Open RPG Dashboard.cmd` launches the app cleanly in the default browser.

### Non-Goals
- No playable canvas world, walking movement, inventory shop economy, or clicker-style fake combat mechanics.
- No manual XP editing or self-check-off buttons that mutate `xp.json`—**Coach remains the sole authority** updating real progress files.
- No database or external cloud backend; all state stays in the local human-readable JSON/CSV files.
- No changes to the `main` branch (must remain a clean mirror of `zaktaka/jeu-progression:main`).

### Anti-Goals (Failure Conditions)
- Looking like generic corporate Tailwind cards with tiny sprites pasted on top (must feel unmistakably like a cohesive pixel-art RPG menu).
- Cluttered or illegible pixel fonts that make daily reading tiring (pixel display font for titles/badges, clean readable font for quest descriptions and numbers).
- Broken startup if `F:/CDI/OptiCare` external drive is disconnected or `suivi.csv` is missing (must degrade gracefully).
- Any commit authored by anyone other than `keitasu <keitasu707@gmail.com>`.

---

## 3. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
| --- | --- | --- | --- |
| **A. Static HTML (`jeu.mjs` + `assets/`)** | Upgrade `gabarit.html` with generated pixel art PNGs and static JS tabs. | Instant 0.5s double-click open, zero npm overhead; but read-only snapshot requiring manual rebuild and harder to scale into rich interactive panels. | Not chosen |
| **B. Local React + Vite + Tailwind App (`app/`)** | Dedicated React + TypeScript + Tailwind + Vite app powered by `jeu.mjs` via a Vite dev middleware + file watcher, with bespoke generated pixel-art PNGs. | Full component architecture, instant live reload when Coach updates JSON/CSV, smooth tab transitions, interactive read-only XP simulator, easy long-term expansion (Anki stats, Exam history); requires `npm install` + launcher `.cmd`. | **Selected by user** ("full power of React, Tailwind, and Vite so we can customize it as hard as possible") |
| **C. Module inside `Klicka` Electron Hub** | Embed directly into existing `automation-hub`. | Convenient desktop presence, but tightly couples the learning RPG to `Klicka` instead of keeping it a standalone repo/project. | Not chosen |

---

## 4. Technical Architecture & Data Flow

### Folder Layout (inside `E:\personal-workspace\candidatures\jeu-progression` on `personal` branch)
```text
jeu-progression/
├── jeu.mjs                      # Shared pure calculation core (keeps --test, --due, and static fallback working!)
├── quetes.json                  # Quests, 6 domains, calibrated depart XP, rewards, repo paths
├── xp.json                      # Coach-signed XP journal (source of truth)
├── drills.json                  # Spaced-repetition queue (1d -> 3d -> 7d -> 21d -> Mastered)
├── flashcards.json              # Coach-generated Anki cards
├── baseline-exam-report.md      # Saved exam reports
├── Open RPG Dashboard.cmd       # 1-click Windows launcher (starts Vite + opens http://localhost:5173)
└── app/                         # New React + Vite + Tailwind + TypeScript RPG UI
    ├── package.json
    ├── vite.config.ts           # Custom plugin serving /api/state + watching parent JSON/CSV files
    ├── tailwind.config.ts
    ├── public/assets/           # Bespoke generated pixel-art PNGs (sprites & backdrops)
    │   ├── bg-day.png
    │   ├── bg-night.png
    │   ├── hero-tier-1.png      # Lv 1-2: Code Initiate
    │   ├── hero-tier-2.png      # Lv 3-4: Stack Apprentice
    │   ├── hero-tier-3.png      # Lv 5-7: Full-Stack Knight
    │   ├── hero-tier-4.png      # Lv 8+:  Hireable Champion
    │   ├── boss-cadenas.png     # Week 1: The Code Reviewer
    │   ├── boss-ogre.png        # Week 2: The Data Ogre
    │   ├── boss-hydre.png       # Week 3: The Security Hydra
    │   └── boss-recruteur.png   # Week 4: The Hiring Manager
    └── src/
        ├── types.ts             # Typed ProgressionState matching jeu.mjs output
        ├── hooks/useProgression.ts # Fetches /api/state + listens to Vite HMR custom event 'progression:update'
        ├── components/
        │   ├── PixelFrame.tsx   # Reusable Stardew-style beveled oak/parchment panel
        │   ├── ArenaStage.tsx   # Top hero vs boss pixel backdrop, evolving hero, boss HP, day/night toggle
        │   ├── NextHitBanner.tsx# Single spotlight card showing the #1 highest-impact real task today
        │   ├── QuestsTab.tsx    # Week quests (with Boss HP damage tags), Spaced-Repetition queue, Anki summary
        │   ├── SkillsTab.tsx    # 6 Domain level bars + SVG radar + 4-Tier Hero Evolution showcase
        │   ├── BossRoadmapTab.tsx # 4-week Boss trail (Defeated/Active/Locked) + Exam score history
        │   └── EconomyTab.tsx   # Transparent XP table, Rewards chests, Recent XP feed, read-only XP Simulator
        └── App.tsx              # Top HUD + ArenaStage + NextHitBanner + 4-Tab Wooden Game Menu
```

### Live Data Bridge (`jeu.mjs` → Vite Middleware)
- Refactor `jeu.mjs` cleanly so `buildProgressionState()` is an exported function and guard the CLI entrypoint (`if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))`) so importing `jeu.mjs` from Vite executes **zero** top-level side effects, while `node jeu.mjs`, `node jeu.mjs --test`, and `node jeu.mjs --due` stay 100% backward-compatible.
- `buildProgressionState()` returns everything already in `ETAT` **plus**:
  - `semaines`: full metadata for all 4 weeks (`n`, `boss`, `sprite`, `battu`, `combat`, `quetesDone`, `quetesTotal`, `totalXp`) so the Boss Roadmap tab shows defeated trophies, active boss, and locked future bosses.
  - `flashcards`: `{ total, byDeck }` from `flashcards.json`.
  - `exams`: extracted list of `type === "exam"` entries from `xp.json` (`date`, `texte`, `xp`, plus optional `score`/`maxScore` if provided — no breaking schema migration).
  - `xpRules`: canonical XP values (`commit`, `application`, `minimum`, `recit`, `objectif`, `drill`, `drillMastery`, `exam`, `boss`) so the UI never hardcodes stale numbers.
  - `sources`: `{ opticareAvailable: boolean, opticareCached: boolean, suiviAvailable: boolean }` — whenever `F:/CDI/OptiCare` is reachable, `jeu.mjs` snapshots commit dates into a gitignored `.commit-cache.json` so unplugging the external `F:` drive never causes your Hero to lose XP or de-evolve (shows a quiet *"F: offline (cached)"* badge instead).
- In `app/vite.config.ts`, a lightweight Vite plugin:
  1. Serves `GET /api/state` by calling `buildProgressionState()` directly from `../jeu.mjs`.
  2. Watches `../quetes.json`, `../xp.json`, `../drills.json`, `../flashcards.json`, and `E:/personal-workspace/candidatures/suivi.csv` (if present), emitting `server.ws.send({ type: 'custom', event: 'progression:update' })` on change so React refreshes seamlessly without manual reload.
  3. On `vite build`, also writes a static fallback `dist/state.json` so `npm run preview` works offline too.
- **Launcher (`Open RPG Dashboard.cmd`):** Checks if `localhost:5173` is already listening—if so, just opens the browser without spawning a duplicate server. Otherwise runs `npm install` only if `app/node_modules` is missing, starts Vite on port `5173` (`strictPort: true`), and opens `http://localhost:5173`.
- **Git Hygiene (`.gitignore`):** Ignore `app/node_modules/`, `app/dist/`, `.commit-cache.json`, `anki-export.tsv`, and `json answers/` while committing bespoke generated pixel-art PNGs in `app/public/assets/` cleanly on the `personal` branch under `keitasu`.

---

## 5. Visual & Psychological Design Details

### Hero Evolution System (Identity Hook)
| Tier | Level Range | Title | Visual Pixel Upgrade |
| --- | --- | --- | --- |
| **Tier 1** | Lv. 1 – 2 | **Code Initiate** | Small pixel Keitasu (short dark hair, neat beard, slate dev hoodie, training notebook) |
| **Tier 2** | Lv. 3 – 4 | **Stack Apprentice** | Emerald-trimmed coder cloak, glowing cyan pixel blade, subtle teal aura |
| **Tier 3** | Lv. 5 – 7 | **Full-Stack Knight** | Crisp emerald-gold scholar-knight attire, radiant code blade, floating rune sparks |
| **Tier 4** | Lv. 8+ | **Hireable Champion** | Legendary golden-emerald pixel mantle, luminous champion aura & pixel familiar |

- **Next Unlock Math (Exact `jeu.mjs` Curve):** Uses `jeu.mjs`'s exact threshold (`palier(lvl) = 100 * (lvl + 1)` → Lv.2 at `200 XP`, Lv.3 at `500 XP`, Lv.5 at `1,400 XP`, Lv.8 at `3,500 XP`) so the **"Next Unlock"** callout always shows exact XP remaining to the next level and next Hero Tier evolution.

### Boss Stakes, `NextHitBanner` & XP Simulator Rules
- **Boss HP per Quest:** Matches `jeu.mjs` (`Math.round(80 / liste.length)` HP per quest, up to 80 HP total; final 20 HP locked behind the Day 7 Closed-Book Mock Interview / Live Demo, visually shown as a **Locked Shield Phase** on the Boss HP bar).
- **`NextHitBanner` Selection Priority:**
  1. **Boss Fight Ready** if `!boss.battu` and (`boss.pv <= 20` or `boss.combat <= today`).
  2. **Oldest Overdue Spaced-Repetition Drill** (`drills.due[0]`).
  3. **First Incomplete Quest** in the active week.
  4. **All Clear** → review Anki cards or preview next week.
- **XP Simulator Scope (`EconomyTab`):** Self-contained read-only preview panel inside `EconomyTab` (toggle incomplete week quests + counters for extra OptiCare commits `0–3`, job apps `0–3`, rebuild drills `0–3`, and Boss defeat toggle) showing projected Total XP, Level, Hero Tier, and Boss HP without mutating real state or overriding the live top HUD.

### Pixel Art Asset Generation & Cutout Rule
- All 10 pixel-art assets (`bg-day.png`, `bg-night.png`, `hero-tier-1..4.png`, `boss-cadenas.png`, `boss-ogre.png`, `boss-hydre.png`, `boss-recruteur.png`) will be generated via **Nano Banana (`image-generator`)** with a cohesive **16-bit Stardew Valley RPG pixel-art style guide**.
- Character and boss sprites will be generated on a flat solid chroma background and cleanly keyed into **true transparent PNGs** (visually verified with `read_file`) so they sit directly on the cozy pixel camp backdrop with soft pixel ground shadows and subtle breathing animations—zero rectangular boxes.

---

## 6. Decisions Left to the Builder
- Exact CSS pixel-bevel box-shadow thicknesses and responsive breakpoints (desktop primary at `1280px+`, clean stacking below `1024px`).
- Optional muted-by-default subtle cozy UI chime toggle on tab switches / simulator toggles.

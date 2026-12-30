# Keitasu RPG — Master Design Philosophy & Feature Roadmap

Updated on **2026-12-30** per Abderrahim's explicit priority:

> **NORTH STAR PRIORITY: MAKE LEARNING FUN, FUN, FUN.**
> Use real game-industry principles + C. Thi Nguyen's **_The Score: How to Stop Playing Somebody Else's Game_** so grinding real engineering mastery feels genuinely joyful, playful, and motivating — never a joyless bureaucratic chore.

---

## Core Design Principles from C. Thi Nguyen's *The Score*

1. **Striving Play Over Achievement Play (Joyful Friction):**
   - People play great games for the *thrill of the struggle*, not just the final trophy.
   - **How we apply it:** Offer voluntary, zero-penalty **Bounties & Challenge Modes** (e.g., *"Solve Bug #1 at L0 zero hints"*, *"10-min closed-book speedrun"*) where trying and failing costs nothing, while pulling it off earns a Crit flash, rare Lore, or Title.
2. **Protect Against Value Capture (Score Serves Craft, Never Replaces It):**
   - *Value capture* happens when a simplified number (XP, streaks, green squares) replaces real skill and curiosity.
   - **How we apply it:** Zero XP for empty busywork. Every XP point is tied to real verifiable engineering craft (working code, closed-book recall, real job apps, real mock defense) — and Coach keeps sole authority over scoring.
3. **Voluntary "Magic Circle" & Weekly "Check Your Game" Rule Check:**
   - Games feel liberating because you can inspect and change the rules whenever a mechanic stops serving you.
   - **How we apply it:** Every Sunday after the Boss review, run a 60-second **"Check Your Game"** check-in: *What felt fun this week? What felt like a tedious metric? Re-tune the rules so YOU own the game.*
4. **Agential Playfulness (Multiple Modes of Play):**
   - Switching how you engage keeps the brain fresh and prevents burnout on one repetitive loop.
   - **How we apply it:** Let Abderrahim choose a session play-mode (**Bug-Slayer**, **Speedrun Drill**, **Explorer/Builder**, **Pitch/Story**) with matching micro-bounties and flavor.

---

## Staged Feature Implementation Schedule (Coach Tracks & Reminds!)

### Phase 0 — Core RPG Foundation *(Shipped 2026-12-30)*
- Stardew-grade React + Vite + Tailwind RPG dashboard synced live to real files (`xp.json`, `quetes.json`, `drills.json`, `flashcards.json`, `suivi.csv`, OptiCare Git).
- 8-Tier multi-month Hero Evolution ladder + 24 sub-tier Armory Gear pieces + bite-sized quest subtasks.
- 6 Unlockable Hero Auras, 6 Guild Titles, 4 Camp Trophies.
- 16-bit Web Audio SFX, hit sparks, arena micro-shake, smooth HD-2D idle sway, Loot-Unlock Celebration Modal.
- **The Grand Chronicle** leather-bound Achievement Book (48 live achievements across 6 ribbons including 12 Secret Feats).

### Phase 1 — Zero-Duplicate Bespoke Pixel Art *(Auto-Scheduled after Nano Banana Cooldown)*
- Generate 10 unique Nano Banana pixel sprites:
  - 4 unique Hero silhouettes (*Bug Hunter*, *API Ranger*, *Systems Vanguard*, *Architecture Paladin*).
  - 6 unique Mini-Boss silhouettes (*Key Imp*, *Double-Book Mimic*, *Cipher Specter*, *Mock Jester*, *Pipeline Gremlin*, *Whiteboard Owl*).

### Phase 2 — *The Score* Playful Mechanics & Coding Exercises *(Unlocks after defeating Mini-Boss #1: The Glitch Beetle)*
- **Voluntary Striving-Play Daily Bounties:** 1 optional, zero-penalty challenge card per day (e.g., *L0 Zero-Hint Solve*, *10-Min Speedrun Rebuild*, *Cold 60s Architecture Pitch*).
- **LeetCode & Code-Puzzle Integration:**
  - Auto-sync accepted solves by LeetCode username (or Coach-verified solves + 1-sentence time/space complexity defense to prevent Value Capture).
  - Tiered XP dopamine hits: **Easy (`+35 XP`)**, **Medium (`+75 XP`)**, **Hard (`+140 XP`)** → maps to `Spring Boot` / Java DSA skill bar + dedicated Chronicle achievements (*First AC*, *10 Solved*, *Medium Slayer*, *7-Day LeetCode Streak*).
  - Real-world **Bug Hunt Challenges** (short broken Spring/Angular/SQL snippets to diagnose & patch cold for instant dopamine).
- **Critical Hits (`1.25x XP`):** Earned for first-try rebuild drills or L0 zero-hint subtask completions, with a golden `CRIT!` pop in the ledger.
- **Bestiary Lore Pages in the Chronicle:** Every slain Mini-Boss & Major Boss unlocks a funny, memorable lore card immortalizing the exact real bug/concept you defeated.
- **Animated XP Count-Up:** Smooth ticking XP bar fill when new progress lands.

### Phase 3 — Deep Habit Loops & Boss Raid Focus *(Unlocks after defeating Week 1 Boss: The Code Reviewer)*
- **Built-In "Boss Raid" 25-Minute Focus Timer:** Launch deep-work sprints straight from the clearing with optional cozy campfire ambience.
- **Streak Freeze Shields:** Earn 1 shield every 5 consecutive streak days to protect long streaks from sick/chaotic days without rage-quitting.
- **Visible "Skill Rust" (Gentle Loss Aversion):** Overdue drills (>3 days) show a subtle "Rusty" badge on their domain bar — one 15-minute closed-book drill polishes it right back to emerald.

### Phase 4 — Agency, Reflection & Live Telemetry *(Unlocks during Week 2–3)*
- **Agential Session Modes:** Pick your session vibe (*Bug-Slayer*, *Speedrun Drill*, *Explorer*, *Pitch Mode*).
- **Weekly "Check Your Game" Prompt (from *The Score*):** Quick rule-tuning reflection inside the Chronicle so metrics stay fun and never capture your motivation.
- **Multi-Repo Git + Anki Live Telemetry:** Auto-track commits across `OptiCare`, `Klicka`, and future repos + sync daily Anki reviews.

### Phase 5 — Career-Long Endgame *(Unlocks at Month 1 Graduation — OptiCare v1.0)*
- **Multi-Season Campaign Architecture:**
  - *Season 1:* The OptiCare Forging (Weeks 1–4)
  - *Season 2:* The Interview Gauntlet (System Design, DSA, AI/RAG, Live Technical Screens)
  - *Season 3:* First 90 Days as a Hired Engineer
- **Hall of Fame & Exam Score Curve:** Visual chart of closed-book exam progress (`Exam 1: 26.1% -> Exam 2 -> Exam 3`) as concrete proof against imposter syndrome.
- **Proof-of-Work Trophy Links:** Every defeated Boss links directly to the actual Git commits, PRs, and exam reports that killed it.

---

## Coach Reminder Protocol
Whenever Abderrahim clears a milestone above (starting with **Mini-Boss #1: The Glitch Beetle**), Coach MUST proactively remind him:
> *"You just unlocked Phase X of our RPG Roadmap! Ready to claim your feature upgrade from [rpg-future-roadmap.md]?"*

// Personalized RPG progression & spaced-repetition engine for Abderrahim.
// Exports buildProgressionState() for the Vite/React RPG dashboard AND runs cleanly as a CLI.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const ici = (f) => fileURLToPath(new URL(f, import.meta.url));
const jours = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

// Core XP table (quests define their own XP in quetes.json)
export const XP = {
  recit: 30,     // Evening coach check-in / active recall recap
  minimum: 40,   // Minimum Day win (15 min build/drill + 1 app) — keeps streak alive
  objectif: 50,  // Full daily goal — unlocks daily reward
  drill: 60,     // Closed-book spaced-repetition rebuild drill (100 XP at 7d/21d mastery stages)
  exam: 120,     // Diagnostic / active-recall skills exam completed
  notion: 80,    // Bonus concept mastered outside roadmap quests
  boss: 300,     // Weekly mock technical interview + live demo (5/7 without hints)
};

export const XP_COMMIT = 10;
export const MAX_COMMITS_JOUR = 3;
export const XP_APP = 20;
export const MAX_APPS_JOUR = 3;
export const XP_NIVEAU_DOMAINE = 150;
const STAGES_LABELS = ["New", "1d", "3d", "7d", "21d", "Mastered"];

export function xpForLevel(targetLevel) {
  let sum = 0;
  for (let lvl = 1; lvl < targetLevel; lvl++) sum += 100 * (lvl + 1);
  return sum;
}

export function parseCsvLine(line) {
  const out = [];
  let cur = "", inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else cur += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

export function lireApplicationsEnvoyees(csvText) {
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return [];
  const header = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const iDate = header.indexOf("date");
  const iStatut = header.indexOf("statut");
  if (iDate < 0 || iStatut < 0) return [];
  const dates = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const date = (cols[iDate] ?? "").trim();
    const statut = (cols[iStatut] ?? "").trim().toLowerCase();
    if (/^\d{4}-\d\d-\d\d$/.test(date) && (statut === "envoyée" || statut === "envoyee" || statut === "sent")) {
      dates.push(date);
    }
  }
  return dates;
}

export function calculer(plan, journal, commits, aujourdhui, apps = [], drills = [], flashcards = []) {
  const allQuests = plan.semaines.flatMap((s) => s.quetes);
  const quetes = new Map(allQuests.map((q) => [q.id, q]));
  const subtasksMap = new Map();
  for (const q of allQuests) {
    for (const st of q.subtasks ?? []) {
      subtasksMap.set(st.id, { quest: q, subtask: st });
    }
  }

  const vus = new Set();
  const doneSubtasks = new Set();
  const subtaskXpEarnedByQuest = new Map();

  const gains = journal.map((e) => {
    if (!/^\d{4}-\d\d-\d\d$/.test(e.date)) throw new Error(`Invalid date: ${JSON.stringify(e)}`);
    const q = e.type === "quete" ? quetes.get(e.quete) : null;
    const stMatch = e.type === "subtask" ? subtasksMap.get(e.subtask) : null;
    if (e.type === "quete") {
      if (!q) throw new Error(`Unknown entry: ${JSON.stringify(e)}`);
    } else if (e.type === "subtask") {
      if (!stMatch) throw new Error(`Unknown subtask: ${JSON.stringify(e)}`);
    } else if (!(e.type in XP)) {
      throw new Error(`Unknown entry: ${JSON.stringify(e)}`);
    }
    if (e.type === "boss" && !plan.semaines[e.semaine - 1]) throw new Error(`Unknown week: ${JSON.stringify(e)}`);

    const domaine = q?.domaine ?? stMatch?.quest.domaine ?? e.domaine ?? "General";
    if (domaine !== "General" && domaine !== "Général" && !(domaine in plan.depart)) {
      throw new Error(`Unknown domain: ${domaine}`);
    }

    const cle = q
      ? q.id
      : stMatch
        ? `st:${stMatch.subtask.id}`
        : e.type === "boss"
          ? `boss${e.semaine}`
          : e.type === "notion"
            ? `n:${e.texte}`
            : e.type === "drill"
              ? `drill:${e.drill ?? e.texte}:${e.date}`
              : e.type === "exam"
                ? `exam:${e.texte ?? e.date}`
                : e.type + e.date;
    if (vus.has(cle)) throw new Error(`Already counted: ${JSON.stringify(e)}`);
    vus.add(cle);

    if (stMatch) {
      doneSubtasks.add(stMatch.subtask.id);
      const prev = subtaskXpEarnedByQuest.get(stMatch.quest.id) ?? 0;
      subtaskXpEarnedByQuest.set(stMatch.quest.id, prev + stMatch.subtask.xp);
      return {
        ...e,
        quete: stMatch.quest.id,
        domaine,
        texte: stMatch.subtask.texte,
        xp: stMatch.subtask.xp,
      };
    }

    if (q) {
      const alreadyEarned = subtaskXpEarnedByQuest.get(q.id) ?? 0;
      for (const st of q.subtasks ?? []) doneSubtasks.add(st.id);
      const remainingXp = Math.max(0, q.xp - alreadyEarned);
      return { ...e, domaine, texte: q.texte, xp: remainingXp };
    }

    const defaultTexte = {
      recit: "Evening coach check-in",
      minimum: "Minimum day won",
      objectif: "Daily goal reached",
      drill: `Rebuild drill passed${e.stage ? ` (${STAGES_LABELS[e.stage] ?? e.stage})` : ""}`,
      exam: "Skills exam completed",
      boss: `Week ${e.semaine} Boss defeated`,
    }[e.type];
    const texte = e.texte ?? defaultTexte;
    const baseXp = e.type === "drill" && (e.stage ?? 0) >= 3 ? 100 : (e.xp ?? XP[e.type]);
    return { ...e, domaine, texte, xp: baseXp };
  });

  // Helper: a quest is complete if logged directly OR all of its subtasks are completed
  const isQuestDone = (q) => {
    if (!q) return false;
    if (vus.has(q.id)) return true;
    const subs = q.subtasks ?? [];
    return subs.length > 0 && subs.every((st) => doneSubtasks.has(st.id));
  };
  const questProgress = (q) => {
    if (!q) return 0;
    if (isQuestDone(q)) return 1;
    const subs = q.subtasks ?? [];
    if (subs.length === 0) return 0;
    const doneCount = subs.filter((st) => doneSubtasks.has(st.id)).length;
    return doneCount / subs.length;
  };

  // Auto-XP from OptiCare Git commits
  const commitsParJour = {};
  for (const d of commits) if (d >= plan.debut) commitsParJour[d] = (commitsParJour[d] ?? 0) + 1;
  for (const [date, n] of Object.entries(commitsParJour)) {
    gains.push({
      date,
      type: "commit",
      domaine: "Testing / DevOps" in plan.depart ? "Testing / DevOps" : "General",
      texte: `${n} OptiCare commit${n > 1 ? "s" : ""}`,
      xp: Math.min(n, MAX_COMMITS_JOUR) * XP_COMMIT,
    });
  }

  // Auto-XP from sent job/internship applications (suivi.csv)
  const appsParJour = {};
  for (const d of apps) if (d >= plan.debut) appsParJour[d] = (appsParJour[d] ?? 0) + 1;
  for (const [date, n] of Object.entries(appsParJour)) {
    gains.push({
      date,
      type: "application",
      domaine: "Career / Pitch" in plan.depart ? "Career / Pitch" : "General",
      texte: `${n} job application${n > 1 ? "s" : ""} sent`,
      xp: Math.min(n, MAX_APPS_JOUR) * XP_APP,
    });
  }

  // Auto-XP from defeated Mini-Bosses (automatically unlocked when all their linked quests are cleared!)
  for (const s of plan.semaines) {
    for (const mb of s.miniBosses ?? []) {
      const req = mb.quetes ?? [];
      if (req.length > 0 && req.every((qid) => isQuestDone(quetes.get(qid)))) {
        const lastDate = gains
          .filter((g) => (g.type === "quete" || g.type === "subtask") && req.includes(g.quete))
          .map((g) => g.date)
          .sort()
          .at(-1) ?? aujourdhui;
        gains.push({
          date: lastDate,
          type: "miniboss",
          domaine: "Career / Pitch" in plan.depart ? "Career / Pitch" : "General",
          texte: `Mini-Boss defeated: ${mb.nom}`,
          xp: mb.bonusXp ?? 80,
        });
      }
    }
  }

  gains.sort((a, b) => a.date.localeCompare(b.date));

  const total = gains.reduce((s, g) => s + g.xp, 0);
  let niveau = 1, reste = total;
  while (reste >= 100 * (niveau + 1)) reste -= 100 * ++niveau;

  const domaines = Object.entries(plan.depart).map(([nom, depart]) => {
    const xp = depart + gains.filter((g) => g.domaine === nom).reduce((s, g) => s + g.xp, 0);
    return {
      nom,
      xp,
      reste: xp % XP_NIVEAU_DOMAINE,
      palier: XP_NIVEAU_DOMAINE,
      niveau: 1 + Math.floor(xp / XP_NIVEAU_DOMAINE),
      valeur: 1 + xp / XP_NIVEAU_DOMAINE,
    };
  });

  // Streak: both 'recit' and 'minimum' days keep the streak alive (1 missed day forgiven, 2 resets).
  const activeDates = [...new Set(
    gains.filter((g) => g.type === "recit" || g.type === "minimum").map((g) => g.date)
  )].sort();
  let serie = 0;
  for (let i = activeDates.length - 1, suivant = aujourdhui; i >= 0 && jours(activeDates[i], suivant) <= 2; suivant = activeDates[i--]) {
    serie++;
  }

  const battu = (n) => vus.has(`boss${n}`);
  const n = plan.semaines.findIndex((_, i) => !battu(i + 1)) + 1 || plan.semaines.length;
  const sem = plan.semaines[n - 1];
  const questDmg = sem.quetes.length ? Math.round(80 / sem.quetes.length) : 0;
  const liste = sem.quetes.map((q) => {
    const faite = isQuestDone(q);
    const subtasks = (q.subtasks ?? []).map((st) => ({
      ...st,
      faite: faite || doneSubtasks.has(st.id),
    }));
    const subtasksDone = subtasks.filter((st) => st.faite).length;
    return {
      ...q,
      faite,
      bossDamage: questDmg,
      subtasks,
      subtasksDone,
      subtasksTotal: subtasks.length,
    };
  });
  const totalProgress = sem.quetes.reduce((acc, q) => acc + questProgress(q), 0);
  const combat = new Date(Date.parse(plan.debut) + (n * 7 - 1) * 864e5).toISOString().slice(0, 10);
  const bossPv = battu(n) ? 0 : liste.length ? 100 - Math.round((80 * totalProgress) / liste.length) : 100;

  // Full 4-week roadmap metadata (including Mini-Boss unlock chain per week)
  const semaines = plan.semaines.map((s, idx) => {
    const num = idx + 1;
    const done = s.quetes.filter((q) => isQuestDone(q)).length;
    const weekProgress = s.quetes.reduce((acc, q) => acc + questProgress(q), 0);
    const totalQ = s.quetes.length;
    const bossCombat = new Date(Date.parse(plan.debut) + (num * 7 - 1) * 864e5).toISOString().slice(0, 10);
    const weekActive = num === n;
    const weekLocked = num > n;
    let foundActiveMini = false;
    const miniBosses = (s.miniBosses ?? []).map((mb) => {
      const req = mb.quetes ?? [];
      const mbDone = req.filter((qid) => isQuestDone(quetes.get(qid))).length;
      const mbProgress = req.reduce((acc, qid) => acc + questProgress(quetes.get(qid)), 0);
      const mbDefeated = req.length > 0 && mbDone === req.length;
      const mbActive = weekActive && !mbDefeated && !foundActiveMini;
      if (mbActive) foundActiveMini = true;
      const mbLocked = weekLocked || (!mbDefeated && !mbActive);
      return {
        id: mb.id,
        nom: mb.nom,
        sprite: mb.sprite,
        bonusXp: mb.bonusXp ?? 80,
        quetes: req,
        quetesDone: mbDone,
        quetesTotal: req.length,
        pv: mbDefeated ? 0 : req.length ? 100 - Math.round((100 * mbProgress) / req.length) : 100,
        battu: mbDefeated,
        active: mbActive,
        locked: mbLocked,
      };
    });
    const miniBonusTotal = miniBosses.reduce((acc, m) => acc + m.bonusXp, 0);
    return {
      n: num,
      boss: s.boss,
      sprite: s.sprite,
      battu: battu(num),
      active: weekActive,
      locked: weekLocked,
      combat: bossCombat,
      pv: battu(num) ? 0 : totalQ ? 100 - Math.round((80 * weekProgress) / totalQ) : 100,
      quetesDone: done,
      quetesTotal: totalQ,
      totalXp: s.quetes.reduce((acc, q) => acc + q.xp, 0) + miniBonusTotal + XP.boss,
      miniBosses,
    };
  });

  const activeMiniBoss = semaines[n - 1]?.miniBosses.find((m) => m.active) ?? null;

  // Spaced-repetition summary from drills.json
  const allDrills = drills
    .map((d) => ({
      id: d.id,
      domaine: d.domaine,
      titre: d.titre,
      stageNum: d.stage ?? 0,
      stage: STAGES_LABELS[d.stage ?? 0] ?? "New",
      nextReview: d.nextReview,
      due: (d.stage ?? 0) < 5 && d.nextReview <= aujourdhui,
      gapRule: d.gapRule ?? "",
    }))
    .sort((a, b) => a.nextReview.localeCompare(b.nextReview));

  const dueDrills = allDrills.filter((d) => d.due);
  const masteredDrills = drills.filter((d) => (d.stage ?? 0) >= 3).length;

  // Next Boss Hit spotlight selection (deterministic priority from spec)
  const firstOpenQuest = liste.find((q) => !q.faite) ?? null;
  let nextHit;
  if (!battu(n) && (bossPv <= 20 || combat <= aujourdhui)) {
    nextHit = {
      kind: "boss",
      title: `Challenge ${sem.boss} (Mock Technical Interview)`,
      subtitle: "15–20 min closed-book interview + live demo · pass ≥ 5/7 to break the final 20 HP shield",
      domaine: "Boss Fight",
      xp: XP.boss,
      bossDamage: 20,
    };
  } else if (dueDrills.length > 0) {
    const top = dueDrills[0];
    nextHit = {
      kind: "drill",
      title: top.titre,
      subtitle: `Spaced-repetition rebuild drill (${top.stage}, due ${top.nextReview}) — closed-book`,
      domaine: top.domaine,
      xp: top.stageNum >= 2 ? 100 : XP.drill,
      bossDamage: 0,
    };
  } else if (firstOpenQuest) {
    const nextSub = firstOpenQuest.subtasks?.find((st) => !st.faite) ?? null;
    if (nextSub) {
      const subDmg = Math.max(1, Math.round(firstOpenQuest.bossDamage / firstOpenQuest.subtasksTotal));
      nextHit = {
        kind: "quest",
        title: nextSub.texte,
        subtitle: `Subtask ${firstOpenQuest.subtasksDone + 1}/${firstOpenQuest.subtasksTotal} of "${firstOpenQuest.texte}" · deals -${subDmg} HP`,
        domaine: firstOpenQuest.domaine,
        xp: nextSub.xp,
        bossDamage: subDmg,
      };
    } else {
      nextHit = {
        kind: "quest",
        title: firstOpenQuest.texte,
        subtitle: `Active Week ${n} quest · deals -${firstOpenQuest.bossDamage} HP to ${sem.boss}`,
        domaine: firstOpenQuest.domaine,
        xp: firstOpenQuest.xp,
        bossDamage: firstOpenQuest.bossDamage,
      };
    }
  } else {
    nextHit = {
      kind: "clear",
      title: "All current quests cleared — review Anki or preview next week!",
      subtitle: "Zero overdue drills. Keep your streak warm with a quick review.",
      domaine: "General",
      xp: XP.recit,
      bossDamage: 0,
    };
  }

  // Flashcards summary by deck
  const byDeck = {};
  for (const c of flashcards) {
    const deck = c.deck || "Coach::General";
    byDeck[deck] = (byDeck[deck] ?? 0) + 1;
  }

  // Exam history
  const exams = gains
    .filter((g) => g.type === "exam")
    .map((g) => ({
      date: g.date,
      texte: g.texte,
      domaine: g.domaine,
      xp: g.xp,
      score: g.score ?? null,
      maxScore: g.maxScore ?? null,
    }))
    .reverse();

  return {
    joueur: plan.joueur,
    recompenses: plan.recompenses,
    aujourdhui,
    total,
    niveau,
    reste,
    palier: 100 * (niveau + 1),
    domaines,
    serie,
    xpJour: gains.filter((g) => g.date === aujourdhui).reduce((s, g) => s + g.xp, 0),
    derniers: gains.slice(-8).reverse(),
    boss: { n, nom: sem.boss, sprite: sem.sprite, battu: battu(n), combat, pv: bossPv },
    activeMiniBoss,
    quetes: liste,
    semaines,
    butin: {
      jour: vus.has("objectif" + aujourdhui),
      semaine: battu(n) || (n > 1 && battu(n - 1)),
      final: battu(plan.semaines.length),
    },
    drills: {
      total: drills.length,
      due: dueDrills,
      all: allDrills,
      learned: masteredDrills,
    },
    flashcards: {
      total: flashcards.length,
      byDeck,
    },
    exams,
    nextHit,
    xpRules: {
      commit: XP_COMMIT,
      maxCommitsPerDay: MAX_COMMITS_JOUR,
      application: XP_APP,
      maxAppsPerDay: MAX_APPS_JOUR,
      minimum: XP.minimum,
      recit: XP.recit,
      objectif: XP.objectif,
      drill: XP.drill,
      drillMastery: 100,
      exam: XP.exam,
      notion: XP.notion,
      boss: XP.boss,
    },
  };
}

function lireCommitsAvecCache(projet, debut) {
  const cachePath = ici(".commit-cache.json");
  if (projet && existsSync(projet)) {
    try {
      const commits = execFileSync(
        "git",
        ["-C", projet, "log", "--all", "--no-merges", "--format=%ad", "--date=short", `--since=${debut}T00:00:00`],
        { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
      ).split("\n").filter(Boolean);
      try {
        writeFileSync(cachePath, JSON.stringify({ updatedAt: new Date().toISOString(), commits }, null, 2));
      } catch { /* non-fatal */ }
      return { commits, available: true, cached: false };
    } catch { /* fall through to cache */ }
  }
  if (existsSync(cachePath)) {
    try {
      const cached = JSON.parse(readFileSync(cachePath, "utf8"));
      if (Array.isArray(cached.commits)) {
        return { commits: cached.commits, available: false, cached: true };
      }
    } catch { /* ignore broken cache */ }
  }
  return { commits: [], available: false, cached: false };
}

const lire = (f) => JSON.parse(readFileSync(ici(f), "utf8"));

export function buildProgressionState(aujourdhui = new Date().toLocaleDateString("sv")) {
  const plan = lire("quetes.json");
  const commitRes = lireCommitsAvecCache(plan.projet, plan.debut);
  const suiviExists = Boolean(plan.candidatures && existsSync(plan.candidatures));
  const apps = suiviExists ? lireApplicationsEnvoyees(readFileSync(plan.candidatures, "utf8")) : [];
  const drills = existsSync(ici("drills.json")) ? lire("drills.json") : [];
  const flashcards = existsSync(ici("flashcards.json")) ? lire("flashcards.json") : [];
  const etat = calculer(plan, lire("xp.json"), commitRes.commits, aujourdhui, apps, drills, flashcards);
  return {
    ...etat,
    sources: {
      opticareAvailable: commitRes.available,
      opticareCached: commitRes.cached,
      suiviAvailable: suiviExists,
    },
  };
}

function tester() {
  const semaine = (n) => ({
    boss: "B" + n,
    sprite: "ogre",
    quetes: Array.from({ length: 4 }, (_, i) => ({ id: i ? `s${n}-${i}` : `s${n}-jwt`, texte: "Q", domaine: "Spring Boot", xp: 150 })),
  });
  const plan = {
    joueur: "Test",
    debut: "2026-12-28",
    recompenses: ["D", "W", "F"],
    depart: { "Spring Boot": 0, "Testing / DevOps": 0, "Career / Pitch": 0 },
    semaines: [semaine(1), semaine(2)],
  };
  const j = (date, type, r) => ({ date, type, ...r });

  // Empty state + NextHit falls back to first quest
  const vide = calculer(plan, [], [], "2026-12-28", [], [], []);
  assert.deepEqual([vide.total, vide.niveau, vide.serie, vide.boss.pv], [0, 1, 0, 100]);
  assert.equal(vide.nextHit.kind, "quest");
  assert.equal(vide.quetes[0].bossDamage, 20);
  assert.equal(vide.semaines.length, 2);

  // Commits + apps + minimum-day streak + drill + quest + flashcards + exams
  const r = calculer(
    plan,
    [
      j("2026-12-28", "minimum"),
      j("2026-12-30", "recit"),
      j("2026-12-30", "quete", { quete: "s1-jwt" }),
      j("2026-12-30", "drill", { drill: "d1", domaine: "Spring Boot", stage: 3 }),
      j("2026-12-30", "exam", { domaine: "Career / Pitch", texte: "Exam 1", xp: 120 }),
    ],
    ["2026-12-27", ...Array(9).fill("2026-12-28")],
    "2026-12-30",
    ["2026-12-27", "2026-12-28", "2026-12-28", "2026-12-28", "2026-12-28"],
    [{ id: "d1", domaine: "Spring Boot", titre: "T", stage: 1, nextReview: "2026-12-29" }],
    [{ deck: "Coach::Angular", front: "F", back: "B" }],
  );
  // 40 + 30 + 150 + 100 + 120 + 30 + 60 = 530 -> Lv 3 (200+300=500, reste=30)
  assert.equal(r.total, 530);
  assert.deepEqual([r.niveau, r.reste, r.serie, r.boss.pv], [3, 30, 2, 80]);
  assert.equal(r.drills.due.length, 1);
  assert.equal(r.nextHit.kind, "drill");
  assert.equal(r.flashcards.total, 1);
  assert.equal(r.exams.length, 1);

  // Level threshold math matches calculer()
  assert.deepEqual([xpForLevel(1), xpForLevel(2), xpForLevel(3), xpForLevel(5), xpForLevel(8)], [0, 200, 500, 1400, 3500]);

  // Streak resets after 2 missed days
  assert.equal(calculer(plan, [j("2026-12-28", "minimum")], [], "2026-12-31").serie, 0);

  // Boss advances week & unlocks reward
  const b = calculer(plan, [j("2027-01-03", "boss", { semaine: 1 })], [], "2027-01-03");
  assert.deepEqual([b.boss.n, b.butin.semaine, b.butin.final], [2, true, false]);
  assert.equal(b.semaines[0].battu, true);
  assert.equal(b.semaines[1].active, true);

  // Mini-Boss unlocks & auto-awards bonus XP when its linked quests are completed
  const mbPlan = {
    ...plan,
    semaines: [
      {
        ...semaine(1),
        miniBosses: [
          { id: "m1", nom: "Bug", sprite: "mini-bug", bonusXp: 80, quetes: ["s1-jwt"] },
          { id: "m2", nom: "Ghost", sprite: "mini-phantom", bonusXp: 80, quetes: ["s1-1"] },
        ],
      },
      semaine(2),
    ],
  };
  const mbStart = calculer(mbPlan, [], [], "2026-12-28");
  assert.equal(mbStart.activeMiniBoss.id, "m1");
  assert.equal(mbStart.semaines[0].miniBosses[1].locked, true);
  const mbAfter = calculer(mbPlan, [j("2026-12-29", "quete", { quete: "s1-jwt" })], [], "2026-12-29");
  assert.equal(mbAfter.semaines[0].miniBosses[0].battu, true);
  assert.equal(mbAfter.activeMiniBoss.id, "m2");
  assert.equal(mbAfter.total, 150 + 80);

  // Subtasks grant instant micro-XP, chip Mini-Boss/Boss HP, and auto-complete quest without double-counting
  const subPlan = {
    ...plan,
    semaines: [
      {
        boss: "B1",
        sprite: "cadenas",
        miniBosses: [{ id: "m1", nom: "Bug", sprite: "mini-bug", bonusXp: 80, quetes: ["q1"] }],
        quetes: [
          {
            id: "q1",
            texte: "Quest 1",
            domaine: "Spring Boot",
            xp: 100,
            subtasks: [
              { id: "q1-a", texte: "Step A", xp: 50 },
              { id: "q1-b", texte: "Step B", xp: 50 },
            ],
          },
          { id: "q2", texte: "Quest 2", domaine: "Spring Boot", xp: 100 },
        ],
      },
    ],
  };
  const subHalf = calculer(subPlan, [j("2026-12-29", "subtask", { subtask: "q1-a" })], [], "2026-12-29");
  assert.equal(subHalf.total, 50);
  assert.equal(subHalf.quetes[0].faite, false);
  assert.equal(subHalf.quetes[0].subtasksDone, 1);
  assert.equal(subHalf.activeMiniBoss.pv, 50);
  assert.equal(subHalf.boss.pv, 80); // 100 - round(80 * 0.5 / 2) = 80
  const subFull = calculer(
    subPlan,
    [j("2026-12-29", "subtask", { subtask: "q1-a" }), j("2026-12-29", "subtask", { subtask: "q1-b" })],
    [],
    "2026-12-29",
  );
  assert.equal(subFull.quetes[0].faite, true);
  assert.equal(subFull.semaines[0].miniBosses[0].battu, true);
  assert.equal(subFull.total, 100 + 80);
  assert.equal(subFull.boss.pv, 60);

  // CSV parser handles quoted commas & filters only sent rows
  const csv = 'date,site,entreprise,poste,ville,lien,statut,raison\n2026-12-28,LinkedIn,"Acme, Inc.",Dev,Rabat,http://x,envoyée,"Sent, ok"\n2026-12-28,LinkedIn,Foo,PFE,Rabat,http://y,écartée,"Excluded"';
  assert.deepEqual(lireApplicationsEnvoyees(csv), ["2026-12-28"]);

  // Validation errors
  assert.throws(() => calculer(plan, [j("2026-12-28", "quete", { quete: "fake" })], [], "2026-12-28"));
  assert.throws(() => calculer(plan, [j("2026-12-28", "recit"), j("2026-12-28", "recit")], [], "2026-12-28"));
  console.log("Tests OK");
}

// Guard CLI execution so Vite/ESM imports have zero side effects
const isMain = Boolean(process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url));
if (isMain) {
  if (process.argv.includes("--test")) tester();
  else {
    const etat = buildProgressionState();
    if (process.argv.includes("--due")) {
      console.log(`Due spaced-repetition drills (${etat.aujourdhui}): ${etat.drills.due.length}/${etat.drills.total}`);
      for (const d of etat.drills.due) {
        console.log(`- [${d.stage}] (${d.domaine}) ${d.id}: ${d.titre} (due ${d.nextReview})`);
      }
    } else {
      const page = readFileSync(ici("gabarit.html"), "utf8").replace("/*ETAT*/", () => JSON.stringify(etat).replaceAll("<", "\\u003c"));
      writeFileSync(ici("index.html"), page);
      console.log(`Level ${etat.niveau}, ${etat.total} XP, streak ${etat.serie}d, boss ${etat.boss.pv} HP, due drills ${etat.drills.due.length}`);
    }
  }
}

// Personalized RPG progression & spaced-repetition engine for Abderrahim.
// Reads quetes.json, xp.json, drills.json, OptiCare Git commits, and suivi.csv applications -> writes index.html.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const ici = (f) => fileURLToPath(new URL(f, import.meta.url));
const jours = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

// Core XP table (quests define their own XP in quetes.json)
const XP = {
  recit: 30,     // Evening coach check-in / active recall recap
  minimum: 40,   // Minimum Day win (15 min build/drill + 1 app) — keeps streak alive
  objectif: 50,  // Full daily goal — unlocks daily reward
  drill: 60,     // Closed-book spaced-repetition rebuild drill (100 XP at 7d/21d mastery stages)
  exam: 120,     // Diagnostic / active-recall skills exam completed
  notion: 80,    // Bonus concept mastered outside roadmap quests
  boss: 300,     // Weekly mock technical interview + live demo (5/7 without hints)
};

const XP_COMMIT = 10, MAX_COMMITS_JOUR = 3;
const XP_APP = 20, MAX_APPS_JOUR = 3;
const XP_NIVEAU_DOMAINE = 150;
const STAGES_LABELS = ["New", "1d", "3d", "7d", "21d", "Mastered"];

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

export function calculer(plan, journal, commits, aujourdhui, apps = [], drills = []) {
  const quetes = new Map(plan.semaines.flatMap((s) => s.quetes).map((q) => [q.id, q]));
  const vus = new Set();
  const gains = journal.map((e) => {
    if (!/^\d{4}-\d\d-\d\d$/.test(e.date)) throw new Error(`Invalid date: ${JSON.stringify(e)}`);
    const q = e.type === "quete" ? quetes.get(e.quete) : null;
    if (e.type === "quete" ? !q : !(e.type in XP)) throw new Error(`Unknown entry: ${JSON.stringify(e)}`);
    if (e.type === "boss" && !plan.semaines[e.semaine - 1]) throw new Error(`Unknown week: ${JSON.stringify(e)}`);
    const domaine = q?.domaine ?? e.domaine ?? "General";
    if (domaine !== "General" && domaine !== "Général" && !(domaine in plan.depart)) {
      throw new Error(`Unknown domain: ${domaine}`);
    }
    const cle = q
      ? q.id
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
    const defaultTexte = {
      recit: "Evening coach check-in",
      minimum: "Minimum day won",
      objectif: "Daily goal reached",
      drill: `Rebuild drill passed${e.stage ? ` (${STAGES_LABELS[e.stage] ?? e.stage})` : ""}`,
      exam: "Skills exam completed",
      boss: `Week ${e.semaine} Boss defeated`,
    }[e.type];
    const texte = q?.texte ?? e.texte ?? defaultTexte;
    const baseXp = e.type === "drill" && (e.stage ?? 0) >= 3 ? 100 : (q?.xp ?? e.xp ?? XP[e.type]);
    return { ...e, domaine, texte, xp: baseXp };
  });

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

  gains.sort((a, b) => a.date.localeCompare(b.date));

  const total = gains.reduce((s, g) => s + g.xp, 0);
  let niveau = 1, reste = total;
  while (reste >= 100 * (niveau + 1)) reste -= 100 * ++niveau;

  const domaines = Object.entries(plan.depart).map(([nom, depart]) => {
    const xp = depart + gains.filter((g) => g.domaine === nom).reduce((s, g) => s + g.xp, 0);
    return { nom, niveau: 1 + Math.floor(xp / XP_NIVEAU_DOMAINE), valeur: 1 + xp / XP_NIVEAU_DOMAINE };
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
  const liste = sem.quetes.map((q) => ({ ...q, faite: vus.has(q.id) }));
  const faites = liste.filter((q) => q.faite).length;
  const combat = new Date(Date.parse(plan.debut) + (n * 7 - 1) * 864e5).toISOString().slice(0, 10);
  const bossPv = battu(n) ? 0 : liste.length ? 100 - Math.round((80 * faites) / liste.length) : 100;

  // Spaced-repetition summary from drills.json
  const dueDrills = drills
    .filter((d) => (d.stage ?? 0) < 5 && d.nextReview <= aujourdhui)
    .sort((a, b) => a.nextReview.localeCompare(b.nextReview))
    .map((d) => ({
      id: d.id,
      domaine: d.domaine,
      titre: d.titre,
      stage: STAGES_LABELS[d.stage ?? 0] ?? "New",
      nextReview: d.nextReview,
    }));
  const masteredDrills = drills.filter((d) => (d.stage ?? 0) >= 3).length;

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
    derniers: gains.slice(-4).reverse(),
    boss: { n, nom: sem.boss, sprite: sem.sprite, battu: battu(n), combat, pv: bossPv },
    quetes: liste,
    butin: {
      jour: vus.has("objectif" + aujourdhui),
      semaine: battu(n) || (n > 1 && battu(n - 1)),
      final: battu(plan.semaines.length),
    },
    drills: {
      total: drills.length,
      due: dueDrills,
      learned: masteredDrills,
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

  // Empty state
  const vide = calculer(plan, [], [], "2026-12-28", [], []);
  assert.deepEqual([vide.total, vide.niveau, vide.serie, vide.boss.pv], [0, 1, 0, 100]);

  // Commits + apps + minimum-day streak + drill + quest
  const r = calculer(
    plan,
    [
      j("2026-12-28", "minimum"),
      j("2026-12-30", "recit"),
      j("2026-12-30", "quete", { quete: "s1-jwt" }),
      j("2026-12-30", "drill", { drill: "d1", domaine: "Spring Boot", stage: 3 }),
    ],
    ["2026-12-27", ...Array(9).fill("2026-12-28")],
    "2026-12-30",
    ["2026-12-27", "2026-12-28", "2026-12-28", "2026-12-28", "2026-12-28"],
    [{ id: "d1", domaine: "Spring Boot", titre: "T", stage: 1, nextReview: "2026-12-29" }],
  );
  // 40 (minimum) + 30 (recit) + 150 (quete) + 100 (7d drill) + 30 (3 capped commits) + 60 (3 capped apps) = 410
  assert.equal(r.total, 410);
  assert.deepEqual([r.niveau, r.reste, r.serie, r.boss.pv], [2, 210, 2, 80]);
  assert.equal(r.drills.due.length, 1);

  // Streak resets after 2 missed days
  assert.equal(calculer(plan, [j("2026-12-28", "minimum")], [], "2026-12-31").serie, 0);

  // Boss advances week
  const b = calculer(plan, [j("2027-01-03", "boss", { semaine: 1 })], [], "2027-01-03");
  assert.deepEqual([b.boss.n, b.butin.semaine, b.butin.final], [2, true, false]);

  // CSV parser handles quoted commas & filters only sent rows
  const csv = 'date,site,entreprise,poste,ville,lien,statut,raison\n2026-12-28,LinkedIn,"Acme, Inc.",Dev,Rabat,http://x,envoyée,"Sent, ok"\n2026-12-28,LinkedIn,Foo,PFE,Rabat,http://y,écartée,"Excluded"';
  assert.deepEqual(lireApplicationsEnvoyees(csv), ["2026-12-28"]);

  // Validation errors
  assert.throws(() => calculer(plan, [j("2026-12-28", "quete", { quete: "fake" })], [], "2026-12-28"));
  assert.throws(() => calculer(plan, [j("2026-12-28", "recit"), j("2026-12-28", "recit")], [], "2026-12-28"));
  console.log("Tests OK");
}

function lireCommits(projet, debut) {
  if (!projet || !existsSync(projet)) return [];
  try {
    return execFileSync(
      "git",
      ["-C", projet, "log", "--all", "--no-merges", "--format=%ad", "--date=short", `--since=${debut}T00:00:00`],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).split("\n").filter(Boolean);
  } catch {
    return [];
  }
}

const lire = (f) => JSON.parse(readFileSync(ici(f), "utf8"));
if (process.argv.includes("--test")) tester();
else {
  const plan = lire("quetes.json");
  const aujourdhui = new Date().toLocaleDateString("sv");
  const commits = lireCommits(plan.projet, plan.debut);
  const apps = plan.candidatures && existsSync(plan.candidatures)
    ? lireApplicationsEnvoyees(readFileSync(plan.candidatures, "utf8"))
    : [];
  const drills = existsSync(ici("drills.json")) ? lire("drills.json") : [];
  const etat = calculer(plan, lire("xp.json"), commits, aujourdhui, apps, drills);

  if (process.argv.includes("--due")) {
    console.log(`Due spaced-repetition drills (${aujourdhui}): ${etat.drills.due.length}/${etat.drills.total}`);
    for (const d of etat.drills.due) {
      console.log(`- [${d.stage}] (${d.domaine}) ${d.id}: ${d.titre} (due ${d.nextReview})`);
    }
  } else {
    const page = readFileSync(ici("gabarit.html"), "utf8").replace("/*ETAT*/", () => JSON.stringify(etat).replaceAll("<", "\\u003c"));
    writeFileSync(ici("index.html"), page);
    console.log(`Level ${etat.niveau}, ${etat.total} XP, streak ${etat.serie}d, boss ${etat.boss.pv} HP, due drills ${etat.drills.due.length}`);
  }
}

// Lit xp.json (validations du récit du soir) et les commits du projet suivi, puis écrit index.html.
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const ici = (f) => fileURLToPath(new URL(f, import.meta.url));
const jours = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const XP = { recit: 30, objectif: 50, notion: 80, boss: 300 }; // une quête porte son propre XP
const XP_COMMIT = 10, MAX_COMMITS_JOUR = 3, XP_NIVEAU_DOMAINE = 150;

export function calculer(plan, journal, commits, aujourdhui) {
  const quetes = new Map(plan.semaines.flatMap((s) => s.quetes).map((q) => [q.id, q]));
  const vus = new Set();
  const gains = journal.map((e) => {
    if (!/^\d{4}-\d\d-\d\d$/.test(e.date)) throw new Error(`Date invalide : ${JSON.stringify(e)}`);
    const q = e.type === "quete" ? quetes.get(e.quete) : null;
    if (e.type === "quete" ? !q : !(e.type in XP)) throw new Error(`Entrée inconnue : ${JSON.stringify(e)}`);
    if (e.type === "boss" && !plan.semaines[e.semaine - 1]) throw new Error(`Semaine inconnue : ${JSON.stringify(e)}`);
    const domaine = q?.domaine ?? e.domaine ?? "Général";
    if (domaine !== "Général" && !(domaine in plan.depart)) throw new Error(`Domaine inconnu : ${domaine}`);
    // Une quête ou un boss ne compte qu'une fois ; récit et objectif, une fois par jour.
    const cle = q ? q.id : e.type === "boss" ? `boss${e.semaine}` : e.type === "notion" ? `n:${e.texte}` : e.type + e.date;
    if (vus.has(cle)) throw new Error(`Déjà compté : ${JSON.stringify(e)}`);
    vus.add(cle);
    const texte = q?.texte ?? e.texte ?? { recit: "Récit du soir", objectif: "Objectif du jour atteint", boss: `Boss ${e.semaine} vaincu` }[e.type];
    return { ...e, domaine, texte, xp: q?.xp ?? XP[e.type] };
  });

  const parJour = {};
  for (const d of commits) if (d >= plan.debut) parJour[d] = (parJour[d] ?? 0) + 1;
  for (const [date, n] of Object.entries(parJour))
    gains.push({ date, type: "commit", domaine: "Général", texte: `${n} commit${n > 1 ? "s" : ""}`, xp: Math.min(n, MAX_COMMITS_JOUR) * XP_COMMIT });
  gains.sort((a, b) => a.date.localeCompare(b.date));

  const total = gains.reduce((s, g) => s + g.xp, 0);
  let niveau = 1, reste = total;
  while (reste >= 100 * (niveau + 1)) reste -= 100 * ++niveau;

  const domaines = Object.entries(plan.depart).map(([nom, depart]) => {
    const xp = depart + gains.filter((g) => g.domaine === nom).reduce((s, g) => s + g.xp, 0);
    return { nom, niveau: 1 + Math.floor(xp / XP_NIVEAU_DOMAINE), valeur: 1 + xp / XP_NIVEAU_DOMAINE };
  });

  // Un jour manqué est pardonné, deux de suite remettent la série à zéro.
  const recits = gains.filter((g) => g.type === "recit").map((g) => g.date);
  let serie = 0;
  for (let i = recits.length - 1, suivant = aujourdhui; i >= 0 && jours(recits[i], suivant) <= 2; suivant = recits[i--]) serie++;

  const battu = (n) => vus.has(`boss${n}`);
  const n = plan.semaines.findIndex((_, i) => !battu(i + 1)) + 1 || plan.semaines.length;
  const sem = plan.semaines[n - 1];
  const liste = sem.quetes.map((q) => ({ ...q, faite: vus.has(q.id) }));
  const faites = liste.filter((q) => q.faite).length;
  const combat = new Date(Date.parse(plan.debut) + (n * 7 - 1) * 864e5).toISOString().slice(0, 10);

  return {
    joueur: plan.joueur, recompenses: plan.recompenses, aujourdhui, total, niveau, reste, palier: 100 * (niveau + 1), domaines, serie,
    xpJour: gains.filter((g) => g.date === aujourdhui).reduce((s, g) => s + g.xp, 0),
    derniers: gains.slice(-3).reverse(),
    // Les quêtes retirent 80 PV au maximum ; les 20 derniers se gagnent au mini-entretien.
    boss: { n, nom: sem.boss, sprite: sem.sprite, battu: battu(n), combat, pv: battu(n) ? 0 : 100 - Math.round((80 * faites) / liste.length) },
    quetes: liste,
    butin: { jour: vus.has("objectif" + aujourdhui), semaine: battu(n) || (n > 1 && battu(n - 1)), final: battu(plan.semaines.length) },
  };
}

function tester() {
  // Plan fixe : les tests passent même si le joueur change ses quêtes.
  const semaine = (n) => ({ boss: "B" + n, sprite: "ogre", quetes: Array.from({ length: 7 }, (_, i) => ({ id: i ? `s${n}-${i}` : `s${n}-jwt`, texte: "Q", domaine: "Node", xp: 150 })) });
  const plan = { debut: "2026-12-28", depart: { Node: 0 }, semaines: [semaine(1), semaine(2)] };
  const j = (date, type, r) => ({ date, type, ...r });
  const vide = calculer(plan, [], [], "2026-12-28");
  assert.deepEqual([vide.total, vide.niveau, vide.serie, vide.boss.pv], [0, 1, 0, 100]);
  const r = calculer(plan, [j("2026-12-28", "recit"), j("2026-12-30", "recit"), j("2026-12-30", "quete", { quete: "s1-jwt" })],
    ["2026-12-27", ...Array(9).fill("2026-12-28")], "2026-12-30");
  assert.equal(r.total, 30 + 30 + 150 + 30); // 9 commits plafonnés à 3, celui d'avant le début ignoré
  assert.deepEqual([r.niveau, r.reste, r.serie, r.boss.pv], [2, 40, 2, 89]);
  assert.equal(calculer(plan, [j("2026-12-28", "recit")], [], "2026-12-31").serie, 0);
  const b = calculer(plan, [j("2027-01-03", "boss", { semaine: 1 })], [], "2027-01-03");
  assert.deepEqual([b.boss.n, b.butin.semaine, b.butin.final], [2, true, false]);
  assert.throws(() => calculer(plan, [j("2026-12-28", "quete", { quete: "faux" })], [], "2026-12-28"));
  assert.throws(() => calculer(plan, [j("2026-12-28", "recit"), j("2026-12-28", "recit")], [], "2026-12-28"));
  console.log("Tests OK");
}

const lire = (f) => JSON.parse(readFileSync(ici(f), "utf8"));
if (process.argv.includes("--test")) tester();
else {
  const plan = lire("quetes.json");
  const commits = plan.projet
    ? execFileSync("git", ["-C", plan.projet, "log", "--all", "--no-merges", "--format=%ad", "--date=short", `--since=${plan.debut}T00:00:00`], { encoding: "utf8" }).split("\n").filter(Boolean)
    : [];
  const etat = calculer(plan, lire("xp.json"), commits, new Date().toLocaleDateString("sv"));
  const page = readFileSync(ici("gabarit.html"), "utf8").replace("/*ETAT*/", () => JSON.stringify(etat).replaceAll("<", "\\u003c"));
  writeFileSync(ici("index.html"), page);
  console.log(`Niveau ${etat.niveau}, ${etat.total} XP, série ${etat.serie}, boss ${etat.boss.pv} PV`);
}

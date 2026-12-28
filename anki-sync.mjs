// Zero-dependency Anki bridge for Abderrahim's coaching workflow.
// Supports:
//   node anki-sync.mjs --export   -> writes anki-export.tsv for 2-click Anki File > Import
//   node anki-sync.mjs --push     -> pushes cards live via AnkiConnect (addon 2055492159, http://127.0.0.1:8765)
//   node anki-sync.mjs --stats    -> fetches today's review count & due/struggling cards via AnkiConnect
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ici = (f) => fileURLToPath(new URL(f, import.meta.url));
const ANKI_URL = "http://127.0.0.1:8765";

function loadCards() {
  const path = ici("flashcards.json");
  if (!existsSync(path)) return [];
  return JSON.parse(readFileSync(path, "utf8"));
}

function escapeTsv(s) {
  return String(s ?? "")
    .replace(/\r?\n/g, "<br>")
    .replace(/\t/g, "    ");
}

function exportTsv(cards) {
  const header = [
    "#separator:tab",
    "#html:true",
    "#deck column:1",
    "#tags column:4",
  ];
  const rows = cards.map((c) => {
    const deck = c.deck || "Coach::General";
    const tags = Array.isArray(c.tags) ? c.tags.join(" ") : (c.tags || "");
    return [escapeTsv(deck), escapeTsv(c.front), escapeTsv(c.back), escapeTsv(tags)].join("\t");
  });
  const out = [...header, ...rows].join("\n") + "\n";
  writeFileSync(ici("anki-export.tsv"), out, "utf8");
  console.log(`Exported ${cards.length} flashcard(s) to anki-export.tsv`);
}

async function ankiCall(action, params = {}) {
  const res = await fetch(ANKI_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, version: 6, params }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.result;
}

async function pushLive(cards) {
  if (!cards.length) {
    console.log("No flashcards in flashcards.json yet.");
    return;
  }
  const decks = [...new Set(cards.map((c) => c.deck || "Coach::General"))];
  for (const d of decks) await ankiCall("createDeck", { deck: d });

  const notes = cards.map((c) => ({
    deckName: c.deck || "Coach::General",
    modelName: "Basic",
    fields: { Front: c.front, Back: c.back },
    options: { allowDuplicate: false, duplicateScope: "deck" },
    tags: Array.isArray(c.tags) ? c.tags : (c.tags ? [c.tags] : ["coach"]),
  }));

  let added = 0, skipped = 0;
  for (const note of notes) {
    try {
      await ankiCall("addNote", { note });
      added++;
    } catch (err) {
      if (String(err.message).toLowerCase().includes("duplicate")) skipped++;
      else throw err;
    }
  }
  console.log(`AnkiConnect push complete: ${added} added, ${skipped} already present.`);
}

async function fetchStats() {
  const reviewedToday = await ankiCall("getNumCardsReviewedToday");
  const dueIds = await ankiCall("findCards", { query: "deck:Coach* is:due" });
  const leechIds = await ankiCall("findCards", { query: "deck:Coach* (tag:leech OR prop:lapses>=3)" });
  console.log(`Anki reviewed today: ${reviewedToday} | Coach due: ${dueIds.length} | Struggling/leeches: ${leechIds.length}`);
}

const args = new Set(process.argv.slice(2));
const cards = loadCards();

if (args.has("--push")) {
  pushLive(cards).catch((err) => {
    console.error(`AnkiConnect unavailable (${err.message}). Make sure Anki Desktop is open with add-on 2055492159 installed, or run --export.`);
    process.exit(1);
  });
} else if (args.has("--stats")) {
  fetchStats().catch((err) => {
    console.error(`AnkiConnect unavailable (${err.message}).`);
    process.exit(1);
  });
} else {
  exportTsv(cards);
}

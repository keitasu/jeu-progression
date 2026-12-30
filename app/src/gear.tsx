import React from "react";

export type GearSlot = "weapon" | "shield" | "armor" | "relic";
export type GearRarity = "common" | "uncommon" | "rare" | "epic" | "legendary";

export interface GearItem {
  id: string;
  tier: number;
  slot: GearSlot;
  name: string;
  xpRequired: number;
  rarity: GearRarity;
  perk: string;
  artKey: keyof typeof GEAR_SPRITES;
}

const PALETTE: Record<string, string> = {
  k: "#23140b",
  w: "#f8fafc",
  g: "#94a3b8",
  d: "#475569",
  b: "#8b5426",
  B: "#5c3314",
  p: "#f3dfba",
  y: "#facc15",
  Y: "#ca8a04",
  e: "#10b981",
  E: "#065f46",
  c: "#22d3ee",
  C: "#a5f3fc",
  s: "#38bdf8",
  S: "#0284c7",
  v: "#a855f7",
  V: "#581c87",
  r: "#ef4444",
  R: "#991b1b",
  o: "#f97316",
};

const GEAR_SPRITES = {
  notebook: [
    "....kkkkkkkk....",
    "...kbbbbbbbbk...",
    "..kbppppppppbk..",
    "..kbpkkppkkpbk..",
    "..kbppppppppbk..",
    "..kbpkkkkkkpbk..",
    "..kbppppppppbk..",
    "..kbpkkkppppbk..",
    "..kbppppppppbk..",
    "..kbBbbbbbbBbk..",
    "...kBBBBBBBBk...",
    "....kkkkkkkk....",
  ],
  dagger: [
    "...........kk...",
    "..........kwwk..",
    ".........kwwgk..",
    "........kwwgk...",
    ".......kwwgk....",
    "......kwwgk.....",
    "....kkwwgk......",
    "...kyyYyk.......",
    "....kbbk........",
    "...kbbk.........",
    "..kyyk..........",
    "..kkk...........",
  ],
  buckler: [
    "....kkkkkkkk....",
    "..kkbbbbbbbbkk..",
    ".kbbgyyyyyygbbk.",
    ".kbgddddddddgbk.",
    ".kbgdccccccdgbk.",
    ".kbgdcwwwwcdgbk.",
    ".kbgdccccccdgbk.",
    ".kbgddddddddgbk.",
    "..kbbgyyyygbbk..",
    "...kkbbbbbbkk...",
    ".....kkkkkk.....",
    "................",
  ],
  hood: [
    ".....kkkkkk.....",
    "...kkeeeeeekk...",
    "..keeeeEEeeeek..",
    ".keeeEEkkEEeeek.",
    ".keeEkkkkkkEeek.",
    ".keeEkkkkkkEeek.",
    ".keeeEkkkkEeeek.",
    "..keeeeEEeeeek..",
    "..kyyeeeeeeyyk..",
    "...keeeeeeeeek..",
    "....kkkkkkkkk...",
    "................",
  ],
  cyanBlade: [
    "............kk..",
    "...........kCCk.",
    "..........kCCck.",
    ".........kCCck..",
    "........kCCck...",
    ".......kCCck....",
    "......kCCck.....",
    "....kkCCck......",
    "...kyyYyk.......",
    "....kEek........",
    "...kEek.........",
    "..kyyk..........",
  ],
  nullShield: [
    "...kkkkkkkkkk...",
    "..kggggggggggk..",
    ".kgssssssssssgk.",
    ".kgsSSccccSSsgk.",
    ".kgsScwwwwcSsgk.",
    ".kgsSSccccSSsgk.",
    ".kgsSSSSSSSSsgk.",
    "..kgssssssssgk..",
    "...kggssssggk...",
    "....kggssggk....",
    ".....kkggkk.....",
    ".......kk.......",
  ],
  belt: [
    "................",
    "................",
    ".kkkkkkkkkkkkkk.",
    "kbbbbkyyyykbbbbk",
    "kbbBBkywwykBBbbk",
    "kbbbbkyyyykbbbbk",
    "kbbBBkYYYYkBBbbk",
    ".kkkkkkkkkkkkkk.",
    "....kbbkkbbk....",
    "....kbbkkbbk....",
    ".....kkkkkk.....",
    "................",
  ],
  compass: [
    ".....kkkkkk.....",
    "....kyyyyyyk....",
    "..kkypppppYyk...",
    ".kyppprrppppyk..",
    ".kyppprrppppyk..",
    ".kypppkkypppyk..",
    ".kyppppccpppyk..",
    ".kyppppccpppyk..",
    "..kkypppppYyk...",
    "....kyyyyyyk....",
    ".....kkkkkk.....",
    "................",
  ],
  crest: [
    "......kkkk......",
    "....kkyyyyk.....",
    "...kyeeeeeeYk...",
    "..kyeEccccEeyk..",
    "..kyeEcwwcEeyk..",
    "..kyeEccccEeyk..",
    "...kyeEEEEeyk...",
    "....kyeEEeyk....",
    ".....kyyyyk.....",
    "......kYYk......",
    ".......kk.......",
    "................",
  ],
  mantle: [
    "....kkkkkkkk....",
    "..kkeeeeeeeeKK..".replace("KK", "kk"),
    ".keEddddddddEek.",
    ".keEdssyyssdEek.",
    ".keEdsswwssdEek.",
    ".keEdssssssdEek.",
    ".keeEddddddEeek.",
    "..keeeeeeeeeek..",
    "..keeeEkkEeeek..",
    "...keee..eeek...",
    "....kkk..kkk....",
    "................",
  ],
  claymore: [
    "............kk..",
    "...........kwwk.",
    "..........kwewk.",
    ".........kwewk..",
    "........kwewk...",
    ".......kwewk....",
    ".....kkwewk.....",
    "...kyyyyYyk.....",
    "....kYYYYk......",
    "...kEek.........",
    "..kEek..........",
    ".kyyk...........",
  ],
  jwtAegis: [
    "...kkkkkkkkkk...",
    "..kyyyyyyyyyyk..",
    ".kyvvvvvvvvvvyk.",
    ".kyvVVyyyyVVvyk.",
    ".kyvVycwwcyVvyk.",
    ".kyvVVyyyyVVvyk.",
    ".kyvVVvvvvVVvyk.",
    "..kyvvvvvvvvyk..",
    "...kyyvvvvyyk...",
    "....kyyvvykk....",
    ".....kkyykk.....",
    ".......kk.......",
  ],
  pauldrons: [
    "................",
    "..kkkk....kkkk..",
    ".kddddk..kddddk.",
    "kdssssdkkdssssdk",
    "kdsyyssddsyyssdk",
    "kdssssddddssssdk",
    ".kddddddddddddk.",
    "..kdddeeeedddk..",
    "...keeeeeeeeek..",
    "....kkkkkkkkk...",
    "................",
    "................",
  ],
  tome: [
    "...kkkkkkkkkk...",
    "..kvvvvvvvvvvk..",
    ".kvVyyyyyyyyVvk.",
    ".kvVyyyyyyyyVvk.",
    ".kvVvvvccvvvVvk.",
    ".kvVvvcwwcvvVvk.",
    ".kvVvvvccvvvVvk.",
    ".kvVvvvvvvvvVvk.",
    ".kvVyyyyyyyyVvk.",
    "..kVVVVVVVVVVk..",
    "...kkkkkkkkkk...",
    "................",
  ],
  greatsword: [
    "............kk..",
    "...........kCCk.",
    "..........kCcyk.",
    ".........kCcyk..",
    "........kCcyk...",
    "......kkCcyk....",
    "....kyyCcyk.....",
    "...kyyYYyk......",
    "....kybbk.......",
    "...kbbk.........",
    "..kEek..........",
    ".kyyk...........",
  ],
  laurel: [
    "................",
    "...kk......kk...",
    "..kyyk....kyyk..",
    ".kyYyk....kyYyk.",
    ".kyyyk....kyyyk.",
    ".kyYyk....kyYyk.",
    "..kyyykkkkkyyk..",
    "...kyyYyyYyyk...",
    "....kkyyyykk....",
    "......kkkk......",
    "................",
    "................",
  ],
  wisp: [
    "......kkkk......",
    "....kkyyyyk.....",
    "...kyywwwwyk....",
    "..kyywwwwwyyk...",
    "..kywkwwwwkyk...",
    "..kyywwwwwyyk...",
    "...kyyoyyoyk....",
    "....kkyyyyk.....",
    ".....kyyyk......",
    "......kyk.......",
    ".......k........",
    "................",
  ],
  seal: [
    "....kkkkkkkk....",
    "..kkyyyyyyyykk..",
    ".kyyrrrrrrrrryyk",
    ".kyrRRyyyyRRryyk",
    ".kyrRywwwwyRryyk",
    ".kyrRRyyyyRRryyk",
    ".kyyrrrrrrrrryyk",
    "..kkyyyyyyyykk..",
    "....krrkkrrk....",
    "...krrk..krrk...",
    "...kkk....kkk...",
    "................",
  ],
};

export const ARMORY_GEAR: GearItem[] = [
  // Tier 1 — Code Initiate (0 -> 900 XP · Start to Mid Week 1)
  { id: "g-notebook", tier: 1, slot: "relic", name: "Oak Training Notebook", xpRequired: 100, rarity: "common", perk: "Started the daily habit", artKey: "notebook" },
  { id: "g-dagger", tier: 1, slot: "weapon", name: "Starter Code Dagger", xpRequired: 250, rarity: "common", perk: "Completed Baseline Exam", artKey: "dagger" },
  { id: "g-buckler", tier: 1, slot: "shield", name: "Debugger's Buckler", xpRequired: 350, rarity: "uncommon", perk: "Blocks duplicate-bug errors", artKey: "buckler" },

  // Tier 2 — Bug Hunter (900 -> 2,000 XP · End of Week 1)
  { id: "g-hood", tier: 2, slot: "armor", name: "Emerald Scout Hood", xpRequired: 1050, rarity: "uncommon", perk: "Stealth tracking for edge-case bugs", artKey: "hood" },
  { id: "g-belt", tier: 2, slot: "armor", name: "Patchwork Utility Belt", xpRequired: 1400, rarity: "uncommon", perk: "Carries Git & Java drill tools", artKey: "belt" },
  { id: "g-compass", tier: 2, slot: "relic", name: "Compass of Recall", xpRequired: 1700, rarity: "rare", perk: "Locks in spaced-repetition reviews", artKey: "compass" },

  // Tier 3 — Stack Apprentice (2,000 -> 4,400 XP · Week 2)
  { id: "g-cyan-blade", tier: 3, slot: "weapon", name: "Cyan Code Blade", xpRequired: 2200, rarity: "rare", perk: "Slices cleanly through CRUD & RxJS", artKey: "cyanBlade" },
  { id: "g-null-shield", tier: 3, slot: "shield", name: "Null-Guard Shield", xpRequired: 2900, rarity: "rare", perk: "Deflects NullPointer & 404 traps", artKey: "nullShield" },
  { id: "g-rel-sigil", tier: 3, slot: "relic", name: "Relational Key Sigil", xpRequired: 3600, rarity: "rare", perk: "Binds JPA @ManyToOne schemas cleanly", artKey: "crest" },

  // Tier 4 — API Ranger (4,400 -> 7,700 XP · Month 1 · OptiCare v1.0)
  { id: "g-solar-saber", tier: 4, slot: "weapon", name: "Solar Edge Saber", xpRequired: 4700, rarity: "rare", perk: "Forged in REST & booking conflict rules", artKey: "claymore" },
  { id: "g-jwt-aegis", tier: 4, slot: "shield", name: "JWT Ward Aegis", xpRequired: 5600, rarity: "epic", perk: "Enforces 401/403 & BCrypt defense", artKey: "jwtAegis" },
  { id: "g-crest", tier: 4, slot: "relic", name: "OptiCare Vanguard Crest", xpRequired: 6600, rarity: "epic", perk: "Month 1 Milestone — OptiCare v1.0 shipped", artKey: "crest" },

  // Tier 5 — Systems Vanguard (7,700 -> 11,900 XP · Month 2)
  { id: "g-void-shield", tier: 5, slot: "shield", name: "Amethyst Ward Shield", xpRequired: 8200, rarity: "epic", perk: "Guards production APIs under load", artKey: "jwtAegis" },
  { id: "g-pauldrons", tier: 5, slot: "armor", name: "Docker Plate Pauldrons", xpRequired: 9400, rarity: "epic", perk: "Containerized CI/CD production armor", artKey: "pauldrons" },
  { id: "g-mantle", tier: 5, slot: "armor", name: "Systems Builder Mantle", xpRequired: 10600, rarity: "epic", perk: "Month 2 — SQL indexing & architecture", artKey: "mantle" },

  // Tier 6 — Full-Stack Knight (11,900 -> 17,000 XP · Month 2.5–3)
  { id: "g-claymore", tier: 6, slot: "weapon", name: "Spring-Forged Claymore", xpRequired: 12400, rarity: "epic", perk: "Cleaves full-stack features cold", artKey: "claymore" },
  { id: "g-tome", tier: 6, slot: "relic", name: "Mockito Tome of Proof", xpRequired: 13900, rarity: "epic", perk: "Proves every critical service path", artKey: "tome" },
  { id: "g-knight-crest", tier: 6, slot: "shield", name: "Citadel Knight Aegis", xpRequired: 15400, rarity: "epic", perk: "Battle-tested across 3 months of reps", artKey: "nullShield" },

  // Tier 7 — Architecture Paladin (17,000 -> 20,900 XP · Month 3.5)
  { id: "g-greatsword", tier: 7, slot: "weapon", name: "Celestial Greatsword", xpRequired: 17500, rarity: "legendary", perk: "System design & AI/RAG pipeline mastery", artKey: "greatsword" },
  { id: "g-paladin-mantle", tier: 7, slot: "armor", name: "Paladin's Azure Mantle", xpRequired: 18700, rarity: "legendary", perk: "Calm authority under whiteboard pressure", artKey: "mantle" },
  { id: "g-whiteboard", tier: 7, slot: "relic", name: "Whiteboard Signet", xpRequired: 19800, rarity: "legendary", perk: "Defends trade-offs without hesitation", artKey: "compass" },

  // Tier 8 — Hireable Champion (20,900+ XP · Month 4 Endgame)
  { id: "g-laurel", tier: 8, slot: "armor", name: "Golden Laurel Circlet", xpRequired: 21400, rarity: "legendary", perk: "Crown of unbroken multi-month discipline", artKey: "laurel" },
  { id: "g-wisp", tier: 8, slot: "shield", name: "Luminous Wisp Familiar", xpRequired: 23000, rarity: "legendary", perk: "Companion of elite engineering craft", artKey: "wisp" },
  { id: "g-seal", tier: 8, slot: "relic", name: "Signed Offer Seal", xpRequired: 25000, rarity: "legendary", perk: "Conquered the job hunt & earned the offer", artKey: "seal" },
];

export function getUnlockedGear(totalXp: number): GearItem[] {
  return ARMORY_GEAR.filter((g) => totalXp >= g.xpRequired);
}

export function getNextGearUnlock(totalXp: number): GearItem | null {
  return ARMORY_GEAR.find((g) => totalXp < g.xpRequired) ?? null;
}

export function getEquippedBySlot(totalXp: number): Record<GearSlot, GearItem | null> {
  const slots: Record<GearSlot, GearItem | null> = {
    weapon: null,
    shield: null,
    armor: null,
    relic: null,
  };
  for (const g of ARMORY_GEAR) {
    if (totalXp >= g.xpRequired) {
      slots[g.slot] = g;
    }
  }
  return slots;
}

export function rarityStyle(rarity: GearRarity): string {
  switch (rarity) {
    case "common":
      return "border-stone-500 bg-stone-700/20 text-stone-700 dark:text-stone-300";
    case "uncommon":
      return "border-emerald-600 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300";
    case "rare":
      return "border-sky-500 bg-sky-500/15 text-sky-800 dark:text-sky-300";
    case "epic":
      return "border-purple-500 bg-purple-500/15 text-purple-800 dark:text-purple-300";
    case "legendary":
      return "border-amber-400 bg-amber-400/20 text-amber-900 dark:text-amber-300";
  }
}

export function PixelGearIcon({
  artKey,
  locked = false,
  className = "h-8 w-8",
}: {
  artKey: keyof typeof GEAR_SPRITES;
  locked?: boolean;
  className?: string;
}): React.ReactElement {
  const grid = GEAR_SPRITES[artKey];
  const h = grid.length;
  const w = grid[0].length;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      className={`${className} ${locked ? "brightness-0 opacity-45" : ""}`}
      aria-hidden="true"
    >
      {grid.map((row, y) =>
        [...row].map((ch, x) => {
          const fill = PALETTE[ch];
          if (!fill) return null;
          return <rect key={`${x}-${y}`} x={x} y={y} width={1.03} height={1.03} fill={fill} />;
        }),
      )}
    </svg>
  );
}

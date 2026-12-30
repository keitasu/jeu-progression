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
  // Tier 1 Set (Initiate's Kit: 0 -> 1,400 XP)
  { id: "g-notebook", tier: 1, slot: "relic", name: "Oak Training Notebook", xpRequired: 100, rarity: "common", perk: "Started the daily habit", artKey: "notebook" },
  { id: "g-dagger", tier: 1, slot: "weapon", name: "Starter Code Dagger", xpRequired: 250, rarity: "common", perk: "Completed Baseline Exam", artKey: "dagger" },
  { id: "g-buckler", tier: 1, slot: "shield", name: "Debugger's Buckler", xpRequired: 350, rarity: "uncommon", perk: "Blocks duplicate-bug errors", artKey: "buckler" },
  { id: "g-hood", tier: 1, slot: "armor", name: "Emerald Scout Hood", xpRequired: 800, rarity: "uncommon", perk: "Cleared Week 1 Mini-Boss & core drills", artKey: "hood" },

  // Tier 2 Set (Apprentice's Arsenal: 1,400 -> 3,500 XP)
  { id: "g-cyan-blade", tier: 2, slot: "weapon", name: "Cyan Code Blade", xpRequired: 1500, rarity: "rare", perk: "Slices cleanly through CRUD & RxJS", artKey: "cyanBlade" },
  { id: "g-null-shield", tier: 2, slot: "shield", name: "Null-Guard Shield", xpRequired: 2000, rarity: "rare", perk: "Deflects NullPointer & 404 traps", artKey: "nullShield" },
  { id: "g-belt", tier: 2, slot: "armor", name: "Traveler's Utility Belt", xpRequired: 2500, rarity: "rare", perk: "Carries SQL & Git mastery tools", artKey: "belt" },
  { id: "g-compass", tier: 2, slot: "relic", name: "Compass of Recall", xpRequired: 3000, rarity: "rare", perk: "Locks in 7-day spaced repetition", artKey: "compass" },

  // Tier 3 Set (Full-Stack Knight Regalia: 3,500 -> 5,400 XP)
  { id: "g-claymore", tier: 3, slot: "weapon", name: "Spring-Forged Claymore", xpRequired: 3700, rarity: "epic", perk: "Cleaves complex APIs & relations", artKey: "claymore" },
  { id: "g-jwt-aegis", tier: 3, slot: "shield", name: "JWT Ward Aegis", xpRequired: 4200, rarity: "epic", perk: "Enforces 401/403 & BCrypt defense", artKey: "jwtAegis" },
  { id: "g-pauldrons", tier: 3, slot: "armor", name: "Docker Plate Pauldrons", xpRequired: 4700, rarity: "epic", perk: "Containerized production armor", artKey: "pauldrons" },
  { id: "g-tome", tier: 3, slot: "relic", name: "Mockito Tome of Proof", xpRequired: 5100, rarity: "epic", perk: "Proves service logic with tests", artKey: "tome" },

  // Tier 4 Set (Hireable Champion Relics: 5,400+ XP)
  { id: "g-greatsword", tier: 4, slot: "weapon", name: "Runic Master Greatsword", xpRequired: 5400, rarity: "legendary", perk: "Full-Stack & AI mastery unlocked", artKey: "greatsword" },
  { id: "g-laurel", tier: 4, slot: "armor", name: "Golden Laurel Circlet", xpRequired: 5800, rarity: "legendary", perk: "Crown of unbroken consistency", artKey: "laurel" },
  { id: "g-wisp", tier: 4, slot: "shield", name: "Luminous Wisp Familiar", xpRequired: 6200, rarity: "legendary", perk: "Companion of elite craftsmanship", artKey: "wisp" },
  { id: "g-seal", tier: 4, slot: "relic", name: "Signed Offer Seal", xpRequired: 6800, rarity: "legendary", perk: "Defeated The Hiring Manager", artKey: "seal" },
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

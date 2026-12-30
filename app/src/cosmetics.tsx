import React from "react";
import type { ProgressionState } from "./types";

export interface AuraOption {
  id: string;
  name: string;
  color: string;
  ringColor: string;
  unlockLabel: string;
  isUnlocked: (state: ProgressionState) => boolean;
}

export interface TitleOption {
  id: string;
  label: string;
  unlockLabel: string;
  isUnlocked: (state: ProgressionState) => boolean;
}

export interface CampTrophy {
  id: string;
  name: string;
  unlockLabel: string;
  artKey: keyof typeof TROPHY_SPRITES;
  isUnlocked: (state: ProgressionState) => boolean;
}

const isMiniBossDefeated = (state: ProgressionState, id: string) =>
  state.semaines.some((w) => w.miniBosses.some((m) => m.id === id && m.battu));

const isWeekBossDefeated = (state: ProgressionState, weekNum: number) =>
  Boolean(state.semaines[weekNum - 1]?.battu);

export const HERO_AURAS: AuraOption[] = [
  {
    id: "mist",
    name: "Initiate Mist",
    color: "rgba(148, 163, 184, 0.45)",
    ringColor: "#94a3b8",
    unlockLabel: "Starter Aura",
    isUnlocked: () => true,
  },
  {
    id: "sparks",
    name: "Debugger Cyan",
    color: "rgba(34, 211, 238, 0.58)",
    ringColor: "#22d3ee",
    unlockLabel: "350 XP",
    isUnlocked: (s) => s.total >= 350,
  },
  {
    id: "flame",
    name: "Streak Ember",
    color: "rgba(251, 146, 60, 0.62)",
    ringColor: "#fb923c",
    unlockLabel: "3-Day Streak",
    isUnlocked: (s) => s.serie >= 3,
  },
  {
    id: "emerald",
    name: "Bug Slayer Jade",
    color: "rgba(16, 185, 129, 0.62)",
    ringColor: "#10b981",
    unlockLabel: "Beat Glitch Beetle",
    isUnlocked: (s) => isMiniBossDefeated(s, "mb-1a"),
  },
  {
    id: "royal",
    name: "Knight Radiance",
    color: "rgba(168, 85, 247, 0.62)",
    ringColor: "#a855f7",
    unlockLabel: "1,400 XP",
    isUnlocked: (s) => s.total >= 1400,
  },
  {
    id: "solar",
    name: "Champion Gold",
    color: "rgba(250, 204, 21, 0.68)",
    ringColor: "#facc15",
    unlockLabel: "4,400 XP",
    isUnlocked: (s) => s.total >= 4400,
  },
];

export const HERO_TITLES: TitleOption[] = [
  {
    id: "initiate",
    label: "Daily Builder",
    unlockLabel: "Starter Title",
    isUnlocked: () => true,
  },
  {
    id: "squasher",
    label: "Bug Squasher",
    unlockLabel: "350 XP",
    isUnlocked: (s) => s.total >= 350,
  },
  {
    id: "streak",
    label: "Unbroken Streak",
    unlockLabel: "3-Day Streak",
    isUnlocked: (s) => s.serie >= 3,
  },
  {
    id: "beetle",
    label: "Beetle Slayer",
    unlockLabel: "Beat Glitch Beetle",
    isUnlocked: (s) => isMiniBossDefeated(s, "mb-1a"),
  },
  {
    id: "reviewer",
    label: "Reviewer's Bane",
    unlockLabel: "Beat Week 1 Boss",
    isUnlocked: (s) => isWeekBossDefeated(s, 1),
  },
  {
    id: "architect",
    label: "OptiCare Architect",
    unlockLabel: "4,400 XP",
    isUnlocked: (s) => s.total >= 4400,
  },
];

const TROPHY_PALETTE: Record<string, string> = {
  k: "#23140b",
  w: "#fffbeb",
  y: "#facc15",
  Y: "#ca8a04",
  o: "#f97316",
  b: "#8b5426",
  B: "#5c3314",
  e: "#10b981",
  E: "#065f46",
  c: "#22d3ee",
  v: "#a855f7",
  g: "#94a3b8",
  d: "#475569",
};

const TROPHY_SPRITES = {
  lantern: [
    ".....kkkk.....",
    "....kddddk....",
    "...kggggggk...",
    "...kgkyykgk...",
    "..kgkywwykgk..",
    "..kgkywwykgk..",
    "..kgkoyyokgk..",
    "...kggggggk...",
    "...kddddddk...",
    "....kbbbbk....",
    "...kBBBBBBk...",
    "....kkkkkk....",
  ],
  banner: [
    "...kk.........",
    "..kyyk........",
    "..kbbkkkkkkkk.",
    "..kbbkeeeeeeek",
    "..kbbkeeyyeeek",
    "..kbbkeywwyeek",
    "..kbbkeeyyeeek",
    "..kbbkeeeeeek.",
    "..kbbkkeeeek..",
    "..kbbk..kkk...",
    "..kbbk........",
    ".kBBBBk.......",
  ],
  grimoire: [
    "..............",
    "..kkkkkkkkkk..",
    ".kvvvvvvvvvvk.",
    ".kvyyccccyyvk.",
    ".kvycwwwwcyvk.",
    ".kvyyccccyyvk.",
    ".kvvvvvvvvvvk.",
    "..kbbbbbbbbk..",
    "....kbbbbk....",
    "....kBBBBk....",
    "...kBBBBBBk...",
    "...kkkkkkkk...",
  ],
  chalice: [
    "..kkkkkkkkkk..",
    ".kyyyyyyyyyyk.",
    "kkyywwwwwwyykk",
    "k.kyyyyyyyyk.k",
    "..kYYYYYYYYk..",
    "...kyyyyyyk...",
    "....kYYYYk....",
    ".....kyyk.....",
    "....kYYYYk....",
    "...kyyyyyyk...",
    "..kYYYYYYYYk..",
    "..kkkkkkkkkk..",
  ],
};

export const CAMP_TROPHIES: CampTrophy[] = [
  {
    id: "t-lantern",
    name: "Campfire Lantern",
    unlockLabel: "250 XP (Unlocked!)",
    artKey: "lantern",
    isUnlocked: (s) => s.total >= 250,
  },
  {
    id: "t-banner",
    name: "Bug-Slayer Guild Flag",
    unlockLabel: "Defeat The Glitch Beetle",
    artKey: "banner",
    isUnlocked: (s) => isMiniBossDefeated(s, "mb-1a"),
  },
  {
    id: "t-grimoire",
    name: "Tome of Recall Stand",
    unlockLabel: "3 Learned Drills or 1,400 XP",
    artKey: "grimoire",
    isUnlocked: (s) => s.drills.learned >= 3 || s.total >= 1400,
  },
  {
    id: "t-chalice",
    name: "Reviewer's Golden Cup",
    unlockLabel: "Defeat Week 1 Boss",
    artKey: "chalice",
    isUnlocked: (s) => isWeekBossDefeated(s, 1),
  },
];

export function PixelTrophyIcon({
  artKey,
  locked = false,
  className = "h-7 w-7",
}: {
  artKey: keyof typeof TROPHY_SPRITES;
  locked?: boolean;
  className?: string;
}): React.ReactElement {
  const grid = TROPHY_SPRITES[artKey];
  const h = grid.length;
  const w = grid[0].length;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      className={`${className} ${locked ? "brightness-0 opacity-35" : ""}`}
      aria-hidden="true"
    >
      {grid.map((row, y) =>
        [...row].map((ch, x) => {
          const fill = TROPHY_PALETTE[ch];
          if (!fill) return null;
          return <rect key={`${x}-${y}`} x={x} y={y} width={1.03} height={1.03} fill={fill} />;
        }),
      )}
    </svg>
  );
}

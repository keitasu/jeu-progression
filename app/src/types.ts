export interface DomainStat {
  nom: string;
  xp: number;
  reste: number;
  palier: number;
  niveau: number;
  valeur: number;
}

export interface SubtaskItem {
  id: string;
  texte: string;
  xp: number;
  faite: boolean;
}

export interface QuestItem {
  id: string;
  texte: string;
  domaine: string;
  xp: number;
  faite: boolean;
  bossDamage: number;
  subtasks?: SubtaskItem[];
  subtasksDone?: number;
  subtasksTotal?: number;
}

export interface BossInfo {
  n: number;
  nom: string;
  sprite: string;
  battu: boolean;
  combat: string;
  pv: number;
}

export interface MiniBossInfo {
  id: string;
  nom: string;
  sprite: string;
  bonusXp: number;
  quetes: string[];
  quetesDone: number;
  quetesTotal: number;
  pv: number;
  battu: boolean;
  active: boolean;
  locked: boolean;
}

export interface WeekSummary {
  n: number;
  boss: string;
  sprite: string;
  battu: boolean;
  active: boolean;
  locked: boolean;
  combat: string;
  pv: number;
  quetesDone: number;
  quetesTotal: number;
  totalXp: number;
  miniBosses: MiniBossInfo[];
}

export interface DrillItem {
  id: string;
  domaine: string;
  titre: string;
  stageNum: number;
  stage: string;
  nextReview: string;
  due: boolean;
  gapRule: string;
}

export interface XpGainItem {
  date: string;
  type: string;
  domaine: string;
  texte: string;
  xp: number;
}

export interface ExamItem {
  date: string;
  texte: string;
  domaine: string;
  xp: number;
  score: number | null;
  maxScore: number | null;
}

export interface NextHitInfo {
  kind: "boss" | "drill" | "quest" | "clear";
  title: string;
  subtitle: string;
  domaine: string;
  xp: number;
  bossDamage: number;
}

export interface XpRules {
  commit: number;
  maxCommitsPerDay: number;
  application: number;
  maxAppsPerDay: number;
  minimum: number;
  recit: number;
  objectif: number;
  drill: number;
  drillMastery: number;
  exam: number;
  notion: number;
  boss: number;
}

export interface ProgressionState {
  joueur: string;
  recompenses: [string, string, string];
  aujourdhui: string;
  total: number;
  niveau: number;
  reste: number;
  palier: number;
  domaines: DomainStat[];
  serie: number;
  xpJour: number;
  derniers: XpGainItem[];
  boss: BossInfo;
  activeMiniBoss: MiniBossInfo | null;
  quetes: QuestItem[];
  semaines: WeekSummary[];
  butin: {
    jour: boolean;
    semaine: boolean;
    final: boolean;
  };
  drills: {
    total: number;
    due: DrillItem[];
    all: DrillItem[];
    learned: number;
  };
  flashcards: {
    total: number;
    byDeck: Record<string, number>;
  };
  exams: ExamItem[];
  nextHit: NextHitInfo;
  xpRules: XpRules;
  sources: {
    opticareAvailable: boolean;
    opticareCached: boolean;
    suiviAvailable: boolean;
  };
}

export interface HeroTier {
  tier: number;
  minLevel: number;
  title: string;
  subtitle: string;
  sprite: string;
  accent: string;
}

export const HERO_TIERS: HeroTier[] = [
  {
    tier: 1,
    minLevel: 1,
    title: "Code Initiate",
    subtitle: "Slate hoodie & training staff — Week 1 bug hunts, Java/SQL core & daily momentum",
    sprite: "/assets/hero-tier-1.png",
    accent: "#64748b",
  },
  {
    tier: 2,
    minLevel: 5,
    title: "Stack Apprentice",
    subtitle: "Emerald traveler cloak & cyan code blade — earned after conquering Week 1",
    sprite: "/assets/hero-tier-2.png",
    accent: "#10b981",
  },
  {
    tier: 3,
    minLevel: 8,
    title: "Full-Stack Knight",
    subtitle: "Scholar-knight armor & arcane shield — earned through JPA relations, JWT & Mockito",
    sprite: "/assets/hero-tier-3.png",
    accent: "#0ea5e9",
  },
  {
    tier: 4,
    minLevel: 10,
    title: "Hireable Champion",
    subtitle: "Legendary gold-emerald mantle & companion wisp — Docker, CI & interview-ready",
    sprite: "/assets/hero-tier-4.png",
    accent: "#eab308",
  },
];

export function xpForLevel(targetLevel: number): number {
  let sum = 0;
  for (let lvl = 1; lvl < targetLevel; lvl++) sum += 100 * (lvl + 1);
  return sum;
}

export function levelFromTotalXp(totalXp: number): { niveau: number; reste: number; palier: number } {
  let niveau = 1;
  let reste = Math.max(0, totalXp);
  while (reste >= 100 * (niveau + 1)) {
    reste -= 100 * ++niveau;
  }
  return { niveau, reste, palier: 100 * (niveau + 1) };
}

export function getHeroTier(level: number): HeroTier {
  for (let i = HERO_TIERS.length - 1; i >= 0; i--) {
    if (level >= HERO_TIERS[i].minLevel) return HERO_TIERS[i];
  }
  return HERO_TIERS[0];
}

export function getNextHeroTier(level: number): HeroTier | null {
  return HERO_TIERS.find((t) => t.minLevel > level) ?? null;
}

export function bossSpritePath(sprite: string): string {
  const map: Record<string, string> = {
    cadenas: "/assets/boss-cadenas.png",
    ogre: "/assets/boss-ogre.png",
    hydre: "/assets/boss-hydre.png",
    recruteur: "/assets/boss-recruteur.png",
    "mini-bug": "/assets/mini-bug.png",
    "mini-phantom": "/assets/mini-phantom.png",
    "mini-imp": "/assets/mini-imp.png",
    "mini-specter": "/assets/mini-specter.png",
  };
  return map[sprite] ?? "/assets/boss-cadenas.png";
}

export function domainBadgeClass(domain: string): string {
  const d = domain.toLowerCase();
  if (d.includes("spring")) return "bg-emerald-700 text-emerald-50 border-emerald-900";
  if (d.includes("angular")) return "bg-rose-700 text-rose-50 border-rose-900";
  if (d.includes("sql") || d.includes("jpa")) return "bg-blue-700 text-blue-50 border-blue-900";
  if (d.includes("sec")) return "bg-purple-700 text-purple-50 border-purple-900";
  if (d.includes("test") || d.includes("devops")) return "bg-amber-700 text-amber-50 border-amber-900";
  if (d.includes("career") || d.includes("pitch")) return "bg-teal-700 text-teal-50 border-teal-900";
  if (d.includes("boss")) return "bg-red-800 text-amber-100 border-red-950";
  return "bg-stone-700 text-stone-100 border-stone-900";
}

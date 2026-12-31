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
    subtitle: "Week 1 · Starting the daily habit, baseline exam & first bug fixes",
    sprite: "/assets/hero-tier-1.png",
    accent: "#64748b",
  },
  {
    tier: 2,
    minLevel: 4,
    title: "Bug Hunter",
    subtitle: "End of Week 1 · Squashing OptiCare bugs, Java muscle memory & core SQL",
    sprite: "/assets/hero-tier-1b.png",
    accent: "#16a34a",
  },
  {
    tier: 3,
    minLevel: 6,
    title: "Stack Apprentice",
    subtitle: "Week 2 · JPA relations, booking API rules & reactive Angular screens",
    sprite: "/assets/hero-tier-2.png",
    accent: "#10b981",
  },
  {
    tier: 4,
    minLevel: 9,
    title: "API Ranger",
    subtitle: "Month 1 · OptiCare v1.0, JWT security, Mockito tests & cold drills",
    sprite: "/assets/hero-tier-2b.png",
    accent: "#e11d48",
  },
  {
    tier: 5,
    minLevel: 12,
    title: "Systems Vanguard",
    subtitle: "Month 2 · Docker, CI/CD, SQL indexing & production reliability",
    sprite: "/assets/hero-tier-3b.png",
    accent: "#9333ea",
  },
  {
    tier: 6,
    minLevel: 15,
    title: "Full-Stack Knight",
    subtitle: "Month 2.5–3 · Deep multi-month Spring Boot, Angular & SQL mastery",
    sprite: "/assets/hero-tier-3.png",
    accent: "#0ea5e9",
  },
  {
    tier: 7,
    minLevel: 18,
    title: "Architecture Paladin",
    subtitle: "Month 3.5 · System design, AI/RAG pipelines & cold whiteboard defense",
    sprite: "/assets/hero-tier-4b.png",
    accent: "#2563eb",
  },
  {
    tier: 8,
    minLevel: 20,
    title: "Hireable Champion",
    subtitle: "Month 4 Endgame · Battle-tested portfolio, mock mastery & offer-ready",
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
    "mini-key-imp": "/assets/mini-key-imp.png",
    "mini-clock-mimic": "/assets/mini-clock-mimic.png",
    "mini-cipher-specter": "/assets/mini-cipher-specter.png",
    "mini-mock-jester": "/assets/mini-mock-jester.png",
    "mini-pipeline-gremlin": "/assets/mini-pipeline-gremlin.png",
    "mini-whiteboard-owl": "/assets/mini-whiteboard-owl.png",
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

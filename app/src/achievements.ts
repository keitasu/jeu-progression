import { HERO_TIERS, xpForLevel, type ProgressionState } from "./types";
import { getUnlockedGear } from "./gear";

export type AchievementCategory =
  | "miniboss"
  | "boss"
  | "evolution"
  | "streaks"
  | "mastery"
  | "secrets";

export type AchievementTier = "bronze" | "silver" | "gold" | "legendary";

export interface AchievementItem {
  id: string;
  category: AchievementCategory;
  title: string;
  description: string;
  tier: AchievementTier;
  unlocked: boolean;
  progressLabel: string;
  pct: number;
  icon: string;
  secret?: boolean;
  secretHint?: string;
}

export interface ChronicleSummary {
  items: AchievementItem[];
  unlockedCount: number;
  totalCount: number;
  pct: number;
  hunterRank: string;
  feedback: string;
  closestToUnlock: AchievementItem[];
}

export function buildChronicle(state: ProgressionState): ChronicleSummary {
  const items: AchievementItem[] = [];
  const unlockedGearCount = getUnlockedGear(state.total).length;
  const completedQuestsCount = state.semaines.reduce((acc, w) => acc + w.quetesDone, 0);
  const w1Bugs = state.quetes.find((q) => q.id === "w1-bugs");
  const domainsAtLv2 = state.domaines.filter((d) => d.niveau >= 2).length;
  const hasCommits = state.derniers.some((g) => g.type === "commit");
  const appEntries = state.derniers.filter((g) => g.type === "application");
  const approxApps = appEntries.reduce((acc, g) => acc + Math.max(1, Math.round(g.xp / Math.max(1, state.xpRules.application))), 0);

  // 1. All 8 Mini-Bosses (live from semaines)
  for (const w of state.semaines) {
    for (const mb of w.miniBosses) {
      const pct = mb.battu ? 100 : Math.max(0, Math.min(99, 100 - mb.pv));
      items.push({
        id: `ach-mb-${mb.id}`,
        category: "miniboss",
        title: `Slay ${mb.nom}`,
        description: `Week ${w.n} Mini-Boss · Clear ${mb.quetesTotal} linked quests (+${mb.bonusXp} Bonus XP)`,
        tier: w.n >= 3 ? "gold" : "silver",
        unlocked: mb.battu,
        progressLabel: mb.battu ? "SLAIN" : `${mb.quetesDone}/${mb.quetesTotal} quests (${100 - mb.pv}% dmg)`,
        pct,
        icon: "⚔️",
      });
    }
  }

  // 2. All 4 Major Weekly Bosses
  for (const w of state.semaines) {
    const pct = w.battu ? 100 : Math.max(0, Math.min(99, 100 - w.pv));
    items.push({
      id: `ach-boss-w${w.n}`,
      category: "boss",
      title: `Conquer ${w.boss}`,
      description: `Week ${w.n} Major Boss · Clear quests & pass Day 7 Mock Interview (+300 XP)`,
      tier: w.n === 4 ? "legendary" : "gold",
      unlocked: w.battu,
      progressLabel: w.battu ? "DEFEATED" : `${100 - w.pv}% Boss HP chipped`,
      pct,
      icon: w.n === 4 ? "👑" : "💀",
    });
  }

  // 3. All 8 Hero Evolution Tiers
  for (const t of HERO_TIERS) {
    const reqXp = xpForLevel(t.minLevel);
    const unlocked = state.niveau >= t.minLevel;
    const pct = reqXp === 0 ? 100 : Math.min(100, Math.round((state.total / reqXp) * 100));
    items.push({
      id: `ach-tier-${t.tier}`,
      category: "evolution",
      title: `Tier ${t.tier}: ${t.title}`,
      description: `Reach Level ${t.minLevel} (${reqXp.toLocaleString()} XP) — ${t.subtitle}`,
      tier: t.tier >= 7 ? "legendary" : t.tier >= 5 ? "gold" : t.tier >= 3 ? "silver" : "bronze",
      unlocked,
      progressLabel: unlocked
        ? `LV ${t.minLevel} UNLOCKED`
        : `${state.total.toLocaleString()} / ${reqXp.toLocaleString()} XP`,
      pct,
      icon: t.tier >= 7 ? "🌟" : t.tier >= 5 ? "🛡️" : "✨",
    });
  }

  // 4. Streaks & Daily Grind (8 creative achievements)
  const streakMilestones: { days: number; title: string; desc: string; tier: AchievementTier; icon: string }[] = [
    { days: 1, title: "First Spark", desc: "Start an active daily momentum streak", tier: "bronze", icon: "🔥" },
    { days: 3, title: "3-Day Ignition", desc: "Hold a 3-day coding or minimum-day streak", tier: "bronze", icon: "🔥" },
    { days: 5, title: "5-Day Iron Habit", desc: "Stay unbroken for 5 straight days", tier: "silver", icon: "⚡" },
    { days: 10, title: "10-Day Unstoppable", desc: "Double-digit daily discipline streak", tier: "gold", icon: "💥" },
    { days: 21, title: "21-Day Neural Lock", desc: "Three full weeks of unbroken momentum", tier: "legendary", icon: "🏆" },
  ];
  for (const sm of streakMilestones) {
    const unlocked = state.serie >= sm.days;
    items.push({
      id: `ach-streak-${sm.days}`,
      category: "streaks",
      title: sm.title,
      description: sm.desc,
      tier: sm.tier,
      unlocked,
      progressLabel: unlocked ? `${sm.days}d CLEARED` : `${state.serie} / ${sm.days} days`,
      pct: Math.min(100, Math.round((state.serie / sm.days) * 100)),
      icon: sm.icon,
    });
  }

  items.push(
    {
      id: "ach-daily-goal",
      category: "streaks",
      title: "Daily Goal Crusher",
      description: "Hit your full Daily Goal to unlock today's guilt-free reward",
      tier: "bronze",
      unlocked: state.butin.jour,
      progressLabel: state.butin.jour ? "UNLOCKED TODAY" : "0 / 1 today",
      pct: state.butin.jour ? 100 : 0,
      icon: "🎯",
    },
    {
      id: "ach-first-commit",
      category: "streaks",
      title: "Code Shipper",
      description: "Push real OptiCare commits tracked automatically by the engine",
      tier: "bronze",
      unlocked: hasCommits,
      progressLabel: hasCommits ? "COMMITS LOGGED" : "Push 1 OptiCare commit",
      pct: hasCommits ? 100 : 0,
      icon: "💻",
    },
    {
      id: "ach-apps-5",
      category: "streaks",
      title: "Pipeline Hunter",
      description: "Send 5+ real job or internship applications tracked in suivi.csv",
      tier: "silver",
      unlocked: approxApps >= 5,
      progressLabel: approxApps >= 5 ? `${approxApps} SENT` : `${approxApps} / 5 sent`,
      pct: Math.min(100, Math.round((approxApps / 5) * 100)),
      icon: "📨",
    },
  );

  // 5. Mastery, Armory & Creative Huntables (8 achievements)
  items.push(
    {
      id: "ach-baseline-exam",
      category: "mastery",
      title: "Honest Mirror",
      description: "Complete your first closed-book diagnostic skills exam",
      tier: "bronze",
      unlocked: state.exams.length >= 1,
      progressLabel: state.exams.length >= 1 ? `${state.exams.length} exam logged` : "0 / 1 exam",
      pct: state.exams.length >= 1 ? 100 : 0,
      icon: "📜",
    },
    {
      id: "ach-gear-3",
      category: "mastery",
      title: "Armed & Ready",
      description: "Unlock 3 Armory Gear pieces (earns Debugger's Buckler at 350 XP)",
      tier: "bronze",
      unlocked: unlockedGearCount >= 3,
      progressLabel: `${Math.min(unlockedGearCount, 3)} / 3 gear`,
      pct: Math.min(100, Math.round((unlockedGearCount / 3) * 100)),
      icon: "🛡️",
    },
    {
      id: "ach-gear-10",
      category: "mastery",
      title: "Armory Collector",
      description: "Unlock 10 distinct pixel Armory weapons, shields, armor & relics",
      tier: "gold",
      unlocked: unlockedGearCount >= 10,
      progressLabel: `${unlockedGearCount} / 10 gear`,
      pct: Math.min(100, Math.round((unlockedGearCount / 10) * 100)),
      icon: "🗡️",
    },
    {
      id: "ach-drill-1",
      category: "mastery",
      title: "Memory Forged",
      description: "Reach 7-day Learned mastery on your first closed-book rebuild drill",
      tier: "silver",
      unlocked: state.drills.learned >= 1,
      progressLabel: `${state.drills.learned} / 1 learned`,
      pct: Math.min(100, Math.round((state.drills.learned / 1) * 100)),
      icon: "🧠",
    },
    {
      id: "ach-drill-5",
      category: "mastery",
      title: "Steel Trap Mind",
      description: "Master 5 spaced-repetition rebuild drills without peeking",
      tier: "gold",
      unlocked: state.drills.learned >= 5,
      progressLabel: `${state.drills.learned} / 5 learned`,
      pct: Math.min(100, Math.round((state.drills.learned / 5) * 100)),
      icon: "🔮",
    },
    {
      id: "ach-anki-15",
      category: "mastery",
      title: "Anki Scholar",
      description: "Build a surgical spaced-repetition deck of 15+ custom flashcards",
      tier: "bronze",
      unlocked: state.flashcards.total >= 15,
      progressLabel: `${state.flashcards.total} / 15 cards`,
      pct: Math.min(100, Math.round((state.flashcards.total / 15) * 100)),
      icon: "🃏",
    },
    {
      id: "ach-bugs-clear",
      category: "mastery",
      title: "Bug Exterminator",
      description: "Fix all 3 real OptiCare bugs (edit return, live delete, @Transactional)",
      tier: "silver",
      unlocked: Boolean(w1Bugs?.faite),
      progressLabel: w1Bugs?.faite
        ? "ALL 3 FIXED"
        : `${w1Bugs?.subtasksDone ?? 0} / ${w1Bugs?.subtasksTotal ?? 3} bugs`,
      pct: w1Bugs?.faite
        ? 100
        : Math.round(((w1Bugs?.subtasksDone ?? 0) / Math.max(1, w1Bugs?.subtasksTotal ?? 3)) * 100),
      icon: "🪲",
    },
    {
      id: "ach-polymath",
      category: "mastery",
      title: "Full-Stack Polymath",
      description: "Raise all 6 engineering skill domains to Level 2 or higher",
      tier: "gold",
      unlocked: domainsAtLv2 >= state.domaines.length && state.domaines.length > 0,
      progressLabel: `${domainsAtLv2} / ${state.domaines.length} domains`,
      pct: state.domaines.length ? Math.round((domainsAtLv2 / state.domaines.length) * 100) : 0,
      icon: "🧭",
    },
  );

  // 6. 12 Creative & Secret Feats (addictive mystery milestones!)
  const domainXp = (namePart: string) =>
    state.domaines.find((d) => d.nom.toLowerCase().includes(namePart))?.xp ?? 0;
  const hasMinimum = state.derniers.some((g) => g.type === "minimum");
  const hasRecit = state.derniers.some((g) => g.type === "recit");
  const week1MiniDone = (state.semaines[0]?.miniBosses ?? []).filter((m) => m.battu).length;
  const cleanDrillSlate = state.drills.total > 0 && state.drills.due.length === 0;
  const maxDayXp = Math.max(
    state.xpJour,
    ...Object.values(
      state.derniers.reduce<Record<string, number>>((acc, g) => {
        acc[g.date] = (acc[g.date] ?? 0) + g.xp;
        return acc;
      }, {}),
    ),
  );

  items.push(
    {
      id: "ach-sec-survivor",
      category: "secrets",
      title: "No-Zero-Day Survivor",
      description: "Win a Minimum Day to protect momentum even when energy is low",
      tier: "bronze",
      unlocked: hasMinimum,
      progressLabel: hasMinimum ? "REVEALED" : "???",
      pct: hasMinimum ? 100 : 0,
      icon: "🕯️",
      secret: true,
      secretHint: "Log a Minimum Day win to prove you never fold on hard days.",
    },
    {
      id: "ach-sec-night-owl",
      category: "secrets",
      title: "Campfire Chronicler",
      description: "Complete an evening active-recall check-in recap with Coach",
      tier: "bronze",
      unlocked: hasRecit,
      progressLabel: hasRecit ? "REVEALED" : "0 / 1 recap",
      pct: hasRecit ? 100 : 0,
      icon: "🦉",
      secret: true,
      secretHint: "Close out a coding day by reciting what you learned cold to Coach.",
    },
    {
      id: "ach-sec-500xp",
      category: "secrets",
      title: "Half-Thousand Vanguard",
      description: "Cross 500 Total XP on your real engineering ledger",
      tier: "bronze",
      unlocked: state.total >= 500,
      progressLabel: `${Math.min(state.total, 500)} / 500 XP`,
      pct: Math.min(100, Math.round((state.total / 500) * 100)),
      icon: "💎",
      secret: true,
      secretHint: "Break past 500 total verified XP.",
    },
    {
      id: "ach-sec-overdrive",
      category: "secrets",
      title: "Overdrive Session",
      description: "Stack 150+ verified XP in a single day of focused work",
      tier: "silver",
      unlocked: maxDayXp >= 150,
      progressLabel: maxDayXp >= 150 ? `${maxDayXp} XP PEAK` : `${maxDayXp} / 150 XP`,
      pct: Math.min(100, Math.round((maxDayXp / 150) * 100)),
      icon: "⚡",
      secret: true,
      secretHint: "Unleash a 150+ XP monster sprint in a single calendar day.",
    },
    {
      id: "ach-sec-clean-slate",
      category: "secrets",
      title: "Zero-Debt Mind",
      description: "Clear every single overdue spaced-repetition rebuild drill to 0 due",
      tier: "silver",
      unlocked: cleanDrillSlate,
      progressLabel: cleanDrillSlate ? "0 OVERDUE" : `${state.drills.due.length} overdue`,
      pct: cleanDrillSlate ? 100 : Math.max(0, Math.round(((state.drills.total - state.drills.due.length) / Math.max(1, state.drills.total)) * 100)),
      icon: "✨",
      secret: true,
      secretHint: "Leave zero overdue rebuild drills standing in your review queue.",
    },
    {
      id: "ach-sec-double-mini",
      category: "secrets",
      title: "Gatekeeper Sweep",
      description: "Slay both Week 1 Mini-Bosses (Glitch Beetle & Search Phantom)",
      tier: "silver",
      unlocked: week1MiniDone >= 2,
      progressLabel: `${week1MiniDone} / 2 Week 1 minis`,
      pct: Math.min(100, Math.round((week1MiniDone / 2) * 100)),
      icon: "🗡️",
      secret: true,
      secretHint: "Clear both shadow lieutenants guarding The Code Reviewer.",
    },
    {
      id: "ach-sec-angular-phoenix",
      category: "secrets",
      title: "Angular Phoenix",
      description: "Rise from 15 starting XP to Level 3 (300+ XP) in Angular",
      tier: "gold",
      unlocked: domainXp("angular") >= 300,
      progressLabel: `${domainXp("angular")} / 300 XP`,
      pct: Math.min(100, Math.round((domainXp("angular") / 300) * 100)),
      icon: "🔥",
      secret: true,
      secretHint: "Turn your weakest exam domain into a Level 3 strength.",
    },
    {
      id: "ach-sec-spring-artisan",
      category: "secrets",
      title: "Spring Boot Artisan",
      description: "Forge Level 3 mastery (300+ XP) in Spring Boot",
      tier: "gold",
      unlocked: domainXp("spring") >= 300,
      progressLabel: `${domainXp("spring")} / 300 XP`,
      pct: Math.min(100, Math.round((domainXp("spring") / 300) * 100)),
      icon: "🍃",
      secret: true,
      secretHint: "Push your backend Spring Boot mastery to Level 3.",
    },
    {
      id: "ach-sec-sql-whisperer",
      category: "secrets",
      title: "SQL Whisperer",
      description: "Reach Level 3 (300+ XP) in JPA / SQL queries & relations",
      tier: "gold",
      unlocked: domainXp("sql") >= 300,
      progressLabel: `${domainXp("sql")} / 300 XP`,
      pct: Math.min(100, Math.round((domainXp("sql") / 300) * 100)),
      icon: "🗄️",
      secret: true,
      secretHint: "Master joins, aggregates, and JPA relations up to Level 3.",
    },
    {
      id: "ach-sec-sec-sentinel",
      category: "secrets",
      title: "Cipher Sentinel",
      description: "Reach Level 3 (300+ XP) in Security, JWT & RBAC defense",
      tier: "gold",
      unlocked: domainXp("sec") >= 300,
      progressLabel: `${domainXp("sec")} / 300 XP`,
      pct: Math.min(100, Math.round((domainXp("sec") / 300) * 100)),
      icon: "🔐",
      secret: true,
      secretHint: "Harden your Security domain all the way to Level 3.",
    },
    {
      id: "ach-sec-1000xp",
      category: "secrets",
      title: "Four-Digit Grinder",
      description: "Cross 1,000 verified Total XP on your career ledger",
      tier: "gold",
      unlocked: state.total >= 1000,
      progressLabel: `${Math.min(state.total, 1000).toLocaleString()} / 1,000 XP`,
      pct: Math.min(100, Math.round((state.total / 1000) * 100)),
      icon: "🏅",
      secret: true,
      secretHint: "Break into four-digit total XP territory.",
    },
    {
      id: "ach-sec-30d",
      category: "secrets",
      title: "Unbreakable Month",
      description: "Sustain a legendary 30-day engineering consistency streak",
      tier: "legendary",
      unlocked: state.serie >= 30,
      progressLabel: `${state.serie} / 30 days`,
      pct: Math.min(100, Math.round((state.serie / 30) * 100)),
      icon: "👑",
      secret: true,
      secretHint: "Hold an unbroken streak across an entire 30-day cycle.",
    },
  );

  const unlockedCount = items.filter((i) => i.unlocked).length;
  const totalCount = items.length;
  const pct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  const hunterRank =
    pct >= 85
      ? "Grandmaster Chronicler"
      : pct >= 60
        ? "Seasoned Trophy Hunter"
        : pct >= 35
          ? "Rising Guild Seeker"
          : pct >= 15
            ? "Apprentice Collector"
            : "Novice Seeker";

  const closestToUnlock = items
    .filter((i) => !i.unlocked)
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 3);

  const topTarget = closestToUnlock[0];
  const feedback =
    unlockedCount === totalCount
      ? "Every achievement in the Chronicle is sealed in gold — you are fully battle-tested!"
      : completedQuestsCount === 0
        ? `Strong foundation logged (${unlockedCount}/${totalCount} sealed). Hunt "${topTarget?.title ?? "Armed & Ready"}" next — clearing 1 overdue drill or 2 OptiCare bugs breaks open your first wave of achievements!`
        : `You've sealed ${unlockedCount}/${totalCount} achievements (${pct}%). Closest prey right now: "${topTarget?.title}" (${topTarget?.progressLabel}). Keep chaining daily streaks to sweep the board!`;

  return {
    items,
    unlockedCount,
    totalCount,
    pct,
    hunterRank,
    feedback,
    closestToUnlock,
  };
}

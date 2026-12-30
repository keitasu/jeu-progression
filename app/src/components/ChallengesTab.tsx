import { ArrowRight, Code2, Flame, Lock, Sparkles, Swords, Zap } from "lucide-react";
import { bossSpritePath, type ProgressionState } from "../types";
import { playTabClick } from "../sound";
import { PixelFrame } from "./PixelFrame";

interface ChallengesTabProps {
  state: ProgressionState;
  night: boolean;
  onGoToQuests: () => void;
}

export function ChallengesTab({ state, night, onGoToQuests }: ChallengesTabProps) {
  const beetle = state.semaines[0]?.miniBosses.find((m) => m.id === "mb-1a") ?? null;
  const unlocked = Boolean(beetle?.battu);
  const hpPct = beetle ? Math.max(0, Math.min(100, beetle.pv)) : 100;

  const previews = [
    {
      icon: Code2,
      title: "LeetCode DSA Sync",
      badge: "+35 / +75 / +140 XP",
      desc: "Link your LeetCode username so accepted Java & Python solves award tiered XP and unlock Chronicle badges.",
    },
    {
      icon: Flame,
      title: "Voluntary Daily Bounties",
      badge: "ZERO PENALTY",
      desc: "Optional Striving-Play challenges (e.g. 10-min speedrun rebuild or L0 zero-hint solve) designed for pure fun friction.",
    },
    {
      icon: Zap,
      title: "Critical Hits (1.25× XP)",
      badge: "L0 BONUS",
      desc: "Solve a subtask with zero hints or ace a rebuild drill on try #1 to land a golden CRIT! flash on the Boss.",
    },
    {
      icon: Sparkles,
      title: "Mini Bug-Hunt Puzzles",
      badge: "5–10 MIN HITS",
      desc: "Short broken Spring Boot, Angular & SQL snippets you diagnose and patch cold for instant dopamine.",
    },
  ];

  return (
    <PixelFrame night={night}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#b88a4a]/60 pb-3">
        <div className="flex items-center gap-2">
          {unlocked ? (
            <Swords className="h-5 w-5 text-emerald-500" />
          ) : (
            <Lock className="h-5 w-5 text-amber-600" />
          )}
          <h2 className="font-pixel text-[13px]">Challenges &amp; Bounties Arena</h2>
        </div>
        <span
          className={`rounded border-2 px-2.5 py-1 font-retro text-[11px] font-bold uppercase ${
            unlocked
              ? "border-emerald-900 bg-emerald-700 text-emerald-50"
              : "border-amber-900 bg-[#2d1a0d] text-amber-300"
          }`}
        >
          {unlocked ? "UNLOCKED · READY FOR PHASE 2!" : "SEALED · BEAT THE GLITCH BEETLE"}
        </span>
      </div>

      {/* Sealed Dungeon Gate Banner */}
      <div
        className={`mt-4 grid grid-cols-1 items-center gap-5 rounded p-4 lg:grid-cols-[auto_1fr_auto] ${
          night ? "stardew-inset-dark" : "stardew-inset"
        }`}
      >
        <div className="relative mx-auto flex h-28 w-28 items-center justify-center rounded border-2 border-[#4a2511] bg-[#24150c]/90">
          <img
            src={bossSpritePath(beetle?.sprite ?? "mini-bug")}
            alt={beetle?.nom ?? "The Glitch Beetle"}
            className={`pixelated h-24 w-24 object-contain ${
              unlocked ? "opacity-45 grayscale" : "sprite-breathe-boss"
            }`}
          />
          {!unlocked && (
            <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-amber-400 bg-[#2d1a0d] text-amber-300 shadow">
              <Lock className="h-3.5 w-3.5" />
            </span>
          )}
        </div>

        <div className="min-w-0">
          <div className="font-retro text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            {unlocked ? "GATE BROKEN!" : "PHASE 2 FEATURE GATE"}
          </div>
          <h3 className="mt-0.5 text-lg font-extrabold leading-snug">
            {unlocked
              ? "You defeated The Glitch Beetle — tell Coach to activate Phase 2 live!"
              : "Defeat Mini-Boss #1 (The Glitch Beetle) to unlock this Arena"}
          </h3>
          <p className="mt-1 text-xs opacity-80">
            Clear Week 1 Quests <strong>w1-bugs</strong> (3 OptiCare bugs) and{" "}
            <strong>w1-java-drill</strong> (3 Java muscle-memory drills) to shatter this lock and unlock LeetCode sync, daily Striving-Play Bounties, and Critical Hits.
          </p>

          {beetle && (
            <div className="mt-3 max-w-md">
              <div className="flex justify-between font-mono text-xs font-bold">
                <span>{beetle.nom}: {beetle.pv} / 100 HP</span>
                <span>{beetle.quetesDone}/{beetle.quetesTotal} quests cleared</span>
              </div>
              <div className="pixel-bar-track mt-1 h-3.5 rounded-sm">
                <div
                  className="bar-sheen h-full bg-gradient-to-r from-amber-700 via-orange-500 to-amber-400 transition-all duration-500"
                  style={{ width: `${hpPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            playTabClick();
            onGoToQuests();
          }}
          className="stardew-tab inline-flex items-center justify-center gap-2 rounded bg-amber-400 px-4 py-2.5 font-retro text-xs font-bold uppercase text-[#2d1a0d] hover:bg-amber-300"
        >
          Hunt Glitch Beetle
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Preview of Locked Features Waiting Inside */}
      <div className="mt-5">
        <div className="mb-2.5 font-retro text-[11px] font-bold uppercase tracking-wider opacity-75">
          What Unlocks Inside This Tab
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {previews.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className={`relative rounded p-3.5 ${night ? "stardew-inset-dark" : "stardew-inset"} ${
                  unlocked ? "" : "opacity-75"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded border border-[#4a2511] bg-[#2d1a0d] text-amber-300">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-bold text-sm">{p.title}</span>
                  </div>
                  <span className="rounded bg-[#2d1a0d] px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                    {unlocked ? p.badge : `🔒 ${p.badge}`}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-snug opacity-80">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </PixelFrame>
  );
}

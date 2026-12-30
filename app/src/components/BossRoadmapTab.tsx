import { ChevronRight, CheckCircle2, ClipboardCheck, Lock, Skull, Swords, Trophy } from "lucide-react";
import { bossSpritePath, type ProgressionState } from "../types";
import { PixelFrame } from "./PixelFrame";

interface BossRoadmapTabProps {
  state: ProgressionState;
  night: boolean;
}

export function BossRoadmapTab({ state, night }: BossRoadmapTabProps) {
  return (
    <div className="space-y-5">
      {/* 4-Week Dungeon Campaign with Mini-Boss Ghost Unlock Chains */}
      <PixelFrame night={night}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#b88a4a]/60 pb-3">
          <div className="flex items-center gap-2">
            <Skull className="h-5 w-5 text-rose-600" />
            <h2 className="font-pixel text-[13px]">4-Week Dungeon Campaign &amp; Mini-Bosses</h2>
          </div>
          <span className="font-retro text-xs opacity-80">
            Crush 2 fast Mini-Bosses per week (+80 XP each) to weaken &amp; unlock the Major Boss!
          </span>
        </div>

        <div className="mt-4 space-y-4">
          {state.semaines.map((w) => (
            <div
              key={w.n}
              className={`rounded p-4 ${night ? "stardew-inset-dark" : "stardew-inset"} ${
                w.active ? "ring-2 ring-amber-400" : ""
              }`}
            >
              {/* Week Header */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded border-2 border-[#4a2511] bg-[#2d1a0d] px-2.5 py-0.5 font-pixel text-[10px] text-amber-300">
                    CHAPTER {w.n}
                  </span>
                  <span className="font-retro text-xs font-bold uppercase">
                    {w.boss}
                  </span>
                  {w.active && (
                    <span className="rounded bg-amber-500 px-2 py-0.5 font-retro text-[10px] font-bold text-[#2d1a0d]">
                      CURRENT CHAPTER
                    </span>
                  )}
                  {w.battu && (
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2 py-0.5 font-retro text-[10px] font-bold text-emerald-50">
                      <Trophy className="h-3 w-3" /> CLEARED
                    </span>
                  )}
                  {w.locked && (
                    <span className="inline-flex items-center gap-1 font-retro text-[10px] font-bold opacity-65">
                      <Lock className="h-3 w-3" /> LOCKED
                    </span>
                  )}
                </div>
                <div className="font-mono text-xs opacity-80">
                  Target: {w.combat} · Bounty: <strong className="text-amber-600 dark:text-amber-300">+{w.totalXp} XP</strong>
                </div>
              </div>

              {/* Dungeon Path: Mini-Boss 1 -> Mini-Boss 2 -> Major Boss */}
              <div className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-[1fr_auto_1fr_auto_1.2fr]">
                {w.miniBosses.map((mb) => (
                  <div key={mb.id} className="contents">
                    <div
                      className={`relative flex flex-col items-center justify-between rounded border-2 p-3 text-center ${
                        mb.active
                          ? "border-amber-500 bg-amber-500/10"
                          : mb.battu
                            ? "border-emerald-700/60 bg-emerald-900/10"
                            : "border-[#8b5426]/40 bg-black/10"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between font-retro text-[9px] font-bold">
                        <span>MINI-BOSS</span>
                        {mb.battu ? (
                          <span className="text-emerald-600 dark:text-emerald-400">✓ DEFEATED</span>
                        ) : mb.active ? (
                          <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-300">
                            <Swords className="h-2.5 w-2.5" /> ACTIVE
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 opacity-65">
                            <Lock className="h-2.5 w-2.5" /> GHOST
                          </span>
                        )}
                      </div>

                      <div className="relative my-2 flex h-24 w-24 items-center justify-center">
                        <img
                          src={bossSpritePath(mb.sprite)}
                          alt={mb.nom}
                          className={`pixelated h-24 w-24 object-contain ${
                            mb.locked
                              ? "brightness-0 opacity-55 contrast-150"
                              : mb.battu
                                ? "opacity-45 grayscale"
                                : "drop-shadow-[0_4px_0_rgba(0,0,0,0.35)]"
                          }`}
                        />
                        {mb.battu && (
                          <span className="absolute -rotate-12 rounded border border-amber-300 bg-[#2d1a0d] px-1.5 py-0.5 font-pixel text-[8px] text-amber-300">
                            KO
                          </span>
                        )}
                      </div>

                      <div className="w-full">
                        <div className="font-pixel text-[10px] leading-snug">{mb.nom}</div>
                        <div className="mt-1 font-mono text-[10px] opacity-75">
                          {mb.quetesDone}/{mb.quetesTotal} quests · +{mb.bonusXp} XP
                        </div>
                        <div className="pixel-bar-track mt-1.5 h-2.5 w-full rounded-sm">
                          <div
                            className={`h-full ${
                              mb.battu
                                ? "bg-emerald-500"
                                : mb.active
                                  ? "bg-gradient-to-r from-amber-600 to-yellow-400"
                                  : "bg-stone-500"
                            }`}
                            style={{ width: `${mb.battu ? 100 : mb.pv}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="hidden md:flex items-center justify-center opacity-60">
                      <ChevronRight className="h-5 w-5" />
                    </div>
                  </div>
                ))}

                {/* Major Boss Card */}
                <div
                  className={`relative flex flex-col items-center justify-between rounded border-2 p-3 text-center ${
                    w.active && !w.battu
                      ? "border-rose-600 bg-rose-500/10"
                      : w.battu
                        ? "border-emerald-700/70 bg-emerald-900/10"
                        : "border-[#8b5426]/40 bg-black/15"
                  }`}
                >
                  <div className="flex w-full items-center justify-between font-retro text-[9px] font-bold">
                    <span>MAJOR BOSS</span>
                    {w.battu ? (
                      <span className="text-emerald-600 dark:text-emerald-400">🏆 CLEARED</span>
                    ) : w.active ? (
                      <span className="text-rose-600 dark:text-rose-400">⚔ WEEK {w.n}</span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 opacity-65">
                        <Lock className="h-2.5 w-2.5" /> GHOST
                      </span>
                    )}
                  </div>

                  <div className="relative my-2 flex h-28 w-28 items-center justify-center">
                    <img
                      src={bossSpritePath(w.sprite)}
                      alt={w.boss}
                      className={`pixelated h-28 w-28 object-contain ${
                        w.locked
                          ? "brightness-0 opacity-55 contrast-150"
                          : w.battu
                            ? "opacity-45 grayscale"
                            : "drop-shadow-[0_5px_0_rgba(0,0,0,0.4)]"
                      }`}
                    />
                    {w.battu && (
                      <span className="absolute -rotate-12 rounded border-2 border-amber-300 bg-[#2d1a0d] px-2 py-0.5 font-pixel text-[8px] text-amber-300">
                        DEFEATED
                      </span>
                    )}
                  </div>

                  <div className="w-full">
                    <div className="font-pixel text-[10px] leading-snug">{w.boss}</div>
                    <div className="mt-1 font-mono text-[10px] opacity-75">
                      {w.pv}/100 HP · Final 20 HP = Mock Interview
                    </div>
                    <div className="pixel-bar-track mt-1.5 h-2.5 w-full rounded-sm">
                      <div
                        className={`h-full ${
                          w.battu
                            ? "bg-emerald-500"
                            : w.active
                              ? "bg-gradient-to-r from-red-800 to-rose-500"
                              : "bg-stone-500"
                        }`}
                        style={{ width: `${w.battu ? 100 : w.pv}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </PixelFrame>

      {/* Closed-Book Exam Archive */}
      <PixelFrame night={night}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#b88a4a]/60 pb-3">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-amber-600" />
            <h2 className="font-pixel text-[13px]">Closed-Book Exam History</h2>
          </div>
          <span className="rounded border-2 border-[#4a2511] bg-[#2d1a0d] px-2.5 py-0.5 font-retro text-xs font-bold text-amber-300">
            {state.exams.length} LOGGED
          </span>
        </div>

        <div className="mt-4 space-y-2.5">
          {state.exams.length > 0 ? (
            state.exams.map((ex, idx) => (
              <div
                key={`${ex.date}-${idx}`}
                className={`flex flex-wrap items-center justify-between gap-3 rounded p-3 ${
                  night ? "stardew-inset-dark" : "stardew-inset"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <div className="text-sm font-bold">{ex.texte}</div>
                    <div className="mt-0.5 font-mono text-xs opacity-75">
                      {ex.date} · Domain: {ex.domaine}
                      {ex.score !== null && ex.maxScore !== null
                        ? ` · Score: ${ex.score}/${ex.maxScore}`
                        : ""}
                    </div>
                  </div>
                </div>
                <span className="rounded border-2 border-[#4a2511] bg-[#2d1a0d] px-2.5 py-1 font-retro text-xs font-bold text-amber-300">
                  +{ex.xp} XP
                </span>
              </div>
            ))
          ) : (
            <div className="text-sm opacity-75">No closed-book exams logged yet.</div>
          )}
        </div>
      </PixelFrame>
    </div>
  );
}

import { CheckCircle2, ClipboardCheck, Lock, Skull, Swords, Trophy } from "lucide-react";
import { bossSpritePath, type ProgressionState } from "../types";
import { PixelFrame } from "./PixelFrame";

interface BossRoadmapTabProps {
  state: ProgressionState;
  night: boolean;
}

export function BossRoadmapTab({ state, night }: BossRoadmapTabProps) {
  return (
    <div className="space-y-5">
      {/* 4-Week Boss Campaign Trail */}
      <PixelFrame night={night}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#b88a4a]/60 pb-3">
          <div className="flex items-center gap-2">
            <Skull className="h-5 w-5 text-rose-600" />
            <h2 className="font-pixel text-[13px]">4-Week Boss Campaign</h2>
          </div>
          <span className="font-retro text-xs opacity-80">
            Every boss represents a real closed-book review, exam, or mock interview
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {state.semaines.map((w) => (
            <div
              key={w.n}
              className={`relative flex flex-col items-center rounded p-4 text-center ${
                night ? "stardew-inset-dark" : "stardew-inset"
              } ${w.active ? "ring-2 ring-rose-500" : ""}`}
            >
              <div className="flex w-full items-center justify-between font-retro text-[10px] font-bold">
                <span>WEEK {w.n}</span>
                {w.battu ? (
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2 py-0.5 text-emerald-50">
                    <Trophy className="h-3 w-3" /> DEFEATED
                  </span>
                ) : w.active ? (
                  <span className="inline-flex items-center gap-1 rounded bg-rose-700 px-2 py-0.5 text-rose-50">
                    <Swords className="h-3 w-3" /> ACTIVE
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 opacity-70">
                    <Lock className="h-3 w-3" /> LOCKED
                  </span>
                )}
              </div>

              <div className="relative my-3 flex h-36 w-36 items-center justify-center">
                <img
                  src={bossSpritePath(w.sprite)}
                  alt={w.boss}
                  className={`pixelated h-36 w-36 object-contain ${
                    w.locked
                      ? "brightness-0 opacity-60 contrast-150"
                      : w.battu
                        ? "opacity-45 grayscale"
                        : "drop-shadow-[0_6px_0_rgba(0,0,0,0.4)]"
                  }`}
                />
                {w.battu && (
                  <span className="absolute -rotate-12 rounded border-2 border-amber-300 bg-[#2d1a0d] px-2 py-0.5 font-pixel text-[9px] text-amber-300">
                    CLEARED
                  </span>
                )}
              </div>

              <div className="font-pixel text-[11px] leading-snug">{w.boss}</div>
              <div className="mt-1 font-mono text-[11px] opacity-75">
                {w.quetesDone}/{w.quetesTotal} quests · {w.pv}/100 HP
              </div>

              <div className="pixel-bar-track mt-2 h-3 w-full rounded-sm">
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

              <div className="mt-2.5 flex w-full items-center justify-between text-[11px] font-mono opacity-80">
                <span>Fight: {w.combat}</span>
                <span className="font-bold text-amber-600 dark:text-amber-300">+{w.totalXp} XP</span>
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

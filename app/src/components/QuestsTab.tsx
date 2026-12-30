import { BookOpen, Brain, Check, Clock, Layers } from "lucide-react";
import { domainBadgeClass, type ProgressionState } from "../types";
import { PixelFrame } from "./PixelFrame";

interface QuestsTabProps {
  state: ProgressionState;
  night: boolean;
}

const STAGE_STEPS = [1, 2, 3, 4, 5];

export function QuestsTab({ state, night }: QuestsTabProps) {
  const doneCount = state.quetes.filter((q) => q.faite).length;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
      {/* Left: Active Week Quest Board */}
      <PixelFrame night={night}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#b88a4a]/60 pb-3">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-amber-600" />
            <h2 className="font-pixel text-[13px]">Week {state.boss.n} Quest Board</h2>
          </div>
          <span className="rounded border-2 border-[#4a2511] bg-[#2d1a0d] px-2.5 py-1 font-retro text-xs font-bold text-amber-300">
            {doneCount} / {state.quetes.length} CLEARED
          </span>
        </div>

        <p className="mt-2.5 text-xs opacity-75">
          Quests are signed off strictly by Coach after verifying working code, commits, or closed-book recall.
        </p>

        <ul className="mt-4 space-y-2.5">
          {state.quetes.map((q) => (
            <li
              key={q.id}
              className={`flex items-start justify-between gap-3 rounded p-3 transition-colors ${
                night ? "stardew-inset-dark" : "stardew-inset"
              } ${q.faite ? "opacity-65" : ""}`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border-2 ${
                    q.faite
                      ? "border-emerald-900 bg-emerald-600 text-white"
                      : "border-[#4a2511] bg-[#fbf0d4]"
                  }`}
                >
                  {q.faite && <Check className="h-4 w-4 stroke-[3]" />}
                </div>
                <div className="min-w-0">
                  <div className={`text-sm font-bold leading-snug ${q.faite ? "line-through" : ""}`}>
                    {q.texte}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded border px-2 py-0.5 font-retro text-[10px] font-bold uppercase ${domainBadgeClass(
                        q.domaine,
                      )}`}
                    >
                      {q.domaine}
                    </span>
                    {!q.faite && q.bossDamage > 0 && (
                      <span className="font-mono text-[11px] font-bold text-rose-600 dark:text-rose-400">
                        -{q.bossDamage} Boss HP
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <span
                className={`shrink-0 rounded border-2 px-2.5 py-1 font-retro text-xs font-bold ${
                  q.faite
                    ? "border-emerald-900 bg-emerald-700 text-emerald-50"
                    : "border-[#4a2511] bg-[#2d1a0d] text-amber-300"
                }`}
              >
                {q.faite ? "DONE" : `+${q.xp} XP`}
              </span>
            </li>
          ))}
        </ul>
      </PixelFrame>

      {/* Right Column: Spaced-Repetition Queue + Anki Deck Status */}
      <div className="space-y-5">
        <PixelFrame night={night}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#b88a4a]/60 pb-3">
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-amber-600" />
              <h2 className="font-pixel text-[12px]">Spaced Repetition</h2>
            </div>
            <span className="rounded border-2 border-[#4a2511] bg-[#2d1a0d] px-2 py-0.5 font-retro text-[11px] font-bold text-amber-300">
              {state.drills.due.length} DUE · {state.drills.learned}/{state.drills.total} LEARNED
            </span>
          </div>

          <p className="mt-2 text-xs opacity-75">
            Stages: <strong>1d → 3d → 7d (Learned) → 21d → Mastered</strong>. Rebuild from blank without peeking.
          </p>

          <div className="mt-3 space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {state.drills.all.map((d) => (
              <div
                key={d.id}
                className={`rounded p-2.5 text-xs ${night ? "stardew-inset-dark" : "stardew-inset"} ${
                  d.due ? "border-l-4 border-l-rose-600" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded border px-1.5 py-0.5 font-retro text-[9px] font-bold uppercase ${domainBadgeClass(
                      d.domaine,
                    )}`}
                  >
                    {d.domaine}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {d.due ? (
                      <span className="rounded bg-rose-700 px-1.5 py-0.5 font-retro text-[9px] font-bold text-white">
                        DUE
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] opacity-75">
                        <Clock className="h-3 w-3" />
                        {d.nextReview}
                      </span>
                    )}
                    <span className="rounded bg-[#2d1a0d] px-1.5 py-0.5 font-retro text-[9px] text-amber-300">
                      {d.stage}
                    </span>
                  </div>
                </div>
                <div className="mt-1.5 font-bold leading-snug">{d.titre}</div>
                <div className="mt-1.5 flex items-center gap-1">
                  {STAGE_STEPS.map((s) => (
                    <span
                      key={s}
                      className={`h-1.5 flex-1 rounded-sm ${
                        d.stageNum >= s ? "bg-emerald-500" : "bg-black/20 dark:bg-white/15"
                      }`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </PixelFrame>

        <PixelFrame night={night}>
          <div className="flex items-center justify-between border-b-2 border-[#b88a4a]/60 pb-2.5">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-amber-600" />
              <h2 className="font-pixel text-[12px]">Anki Flashcards</h2>
            </div>
            <span className="rounded border-2 border-[#4a2511] bg-[#2d1a0d] px-2 py-0.5 font-retro text-[11px] font-bold text-emerald-300">
              {state.flashcards.total} CARDS
            </span>
          </div>

          <div className="mt-3 space-y-1.5 text-xs">
            {Object.entries(state.flashcards.byDeck).length > 0 ? (
              Object.entries(state.flashcards.byDeck).map(([deck, count]) => (
                <div
                  key={deck}
                  className={`flex items-center justify-between rounded px-2.5 py-1.5 ${
                    night ? "stardew-inset-dark" : "stardew-inset"
                  }`}
                >
                  <span className="font-bold">{deck}</span>
                  <span className="font-mono font-bold text-amber-600 dark:text-amber-300">{count}</span>
                </div>
              ))
            ) : (
              <div className="opacity-75">No flashcards generated yet.</div>
            )}
          </div>
        </PixelFrame>
      </div>
    </div>
  );
}

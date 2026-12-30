import { useEffect, useMemo, useState } from "react";
import { BookOpen, Check, Flame, HelpCircle, Lock, Skull, Sparkles, Swords, Trophy, X } from "lucide-react";
import type { ProgressionState } from "../types";
import {
  buildChronicle,
  type AchievementCategory,
  type AchievementTier,
} from "../achievements";
import { playPageTurn, playTabClick } from "../sound";

interface ChronicleBookModalProps {
  state: ProgressionState;
  onClose: () => void;
}

type CategoryFilter = "all" | AchievementCategory;
type StatusFilter = "all" | "hunt" | "unlocked";

const CATEGORIES: { id: CategoryFilter; label: string; icon: typeof BookOpen }[] = [
  { id: "all", label: "All", icon: BookOpen },
  { id: "miniboss", label: "Mini-Bosses", icon: Swords },
  { id: "boss", label: "Major Bosses", icon: Skull },
  { id: "evolution", label: "Hero Classes", icon: Sparkles },
  { id: "streaks", label: "Streaks & Grind", icon: Flame },
  { id: "mastery", label: "Mastery", icon: Trophy },
  { id: "secrets", label: "Secrets", icon: HelpCircle },
];

function tierBadge(tier: AchievementTier, unlocked: boolean): string {
  if (!unlocked) return "border-[#8b5426]/45 bg-[#e6cfa3]/55 text-[#5c3314]/80";
  switch (tier) {
    case "bronze":
      return "border-amber-800 bg-amber-700/15 text-amber-950";
    case "silver":
      return "border-sky-700 bg-sky-600/15 text-sky-950";
    case "gold":
      return "border-amber-500 bg-amber-400/25 text-amber-950";
    case "legendary":
      return "border-purple-600 bg-purple-500/20 text-purple-950";
  }
}

export function ChronicleBookModal({ state, onClose }: ChronicleBookModalProps) {
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");

  const chronicle = useMemo(() => buildChronicle(state), [state]);

  useEffect(() => {
    playPageTurn();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        playTabClick();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const filtered = useMemo(() => {
    return chronicle.items.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (status === "hunt" && item.unlocked) return false;
      if (status === "unlocked" && !item.unlocked) return false;
      return true;
    });
  }, [chronicle.items, category, status]);

  const handleClose = () => {
    playTabClick();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="The Grand Chronicle of Achievements"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      {/* Leather-Bound Stardew/RPG Book Cover Frame */}
      <div
        className="modal-pop relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border-[6px] border-[#3d1c0a] bg-[#5c2c12] p-2 sm:p-3 shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
        style={{
          boxShadow:
            "inset 0 0 0 3px #d89c56, 0 24px 60px rgba(0, 0, 0, 0.78)",
        }}
      >
        {/* Top Leather Spine Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-2.5 pt-1 text-[#fef0d4]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded border-2 border-amber-400 bg-[#2d1407] text-amber-300 shadow">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-pixel text-xs sm:text-sm text-amber-300">
                THE GRAND CHRONICLE
              </h2>
              <div className="font-retro text-[11px] text-amber-100/85">
                {chronicle.hunterRank} · {chronicle.unlockedCount} / {chronicle.totalCount} Achievements Sealed ({chronicle.pct}%)
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="stardew-tab inline-flex items-center gap-1 rounded bg-[#f5e3bc] px-2.5 py-1 font-retro text-[11px] font-bold text-[#2d1a0d] hover:bg-[#fff0cf]"
          >
            <X className="h-3.5 w-3.5" /> Close Tome
          </button>
        </div>

        {/* Open Parchment Two-Page Spread */}
        <div className="relative flex flex-1 flex-col overflow-hidden rounded border-4 border-[#7d451f] bg-gradient-to-b from-[#fbf0d4] via-[#f5e2ba] to-[#edd39f] text-[#2d1a0d]">
          {/* Subtle Center Book Spine Crease (visible on wide screens) */}
          <div
            className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-8 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#5c3314]/15 to-transparent lg:block"
            aria-hidden="true"
          />

          {/* Top Chronicle Overview + Coach General Feedback */}
          <div className="relative z-10 border-b-2 border-[#b88a4a]/70 bg-[#f2dbaf]/85 px-4 py-3">
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-center">
              <div>
                <div className="flex items-center justify-between font-mono text-xs font-extrabold">
                  <span>CHRONICLE COMPLETION</span>
                  <span className="text-emerald-800">
                    {chronicle.unlockedCount} / {chronicle.totalCount} ({chronicle.pct}%)
                  </span>
                </div>
                <div className="pixel-bar-track mt-1.5 h-3.5 rounded-sm">
                  <div
                    className="bar-sheen h-full bg-gradient-to-r from-amber-600 via-amber-400 to-emerald-400 transition-all duration-500"
                    style={{ width: `${Math.max(4, chronicle.pct)}%` }}
                  />
                </div>
                <p className="mt-1.5 text-xs leading-snug text-[#4a2511]">
                  <strong>Coach&apos;s Note:</strong> {chronicle.feedback}
                </p>
              </div>

              {/* Closest Targets to Hunt Down */}
              <div className="rounded border-2 border-[#b88a4a] bg-[#fbf0d4]/90 p-2.5">
                <div className="font-retro text-[10px] font-bold uppercase tracking-wider text-amber-900">
                  🎯 Closest Achievements to Hunt Next
                </div>
                <div className="mt-1.5 space-y-1">
                  {chronicle.closestToUnlock.map((c) => (
                    <div key={c.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-bold">
                        {c.icon} {c.title}
                      </span>
                      <span className="shrink-0 rounded bg-[#2d1a0d] px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                        {c.progressLabel}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bookmark Ribbons & Status Filter */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const count =
                    cat.id === "all"
                      ? chronicle.items.length
                      : chronicle.items.filter((i) => i.category === cat.id).length;
                  const done =
                    cat.id === "all"
                      ? chronicle.unlockedCount
                      : chronicle.items.filter((i) => i.category === cat.id && i.unlocked).length;
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        playPageTurn();
                        setCategory(cat.id);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded border-2 px-2.5 py-1 font-retro text-[10px] font-bold uppercase transition-colors ${
                        active
                          ? "border-[#4a2511] bg-[#2d1a0d] text-amber-300 shadow"
                          : "border-[#b88a4a] bg-[#fbf0d4] text-[#4a2511] hover:bg-[#fff6e0]"
                      }`}
                    >
                      <Icon className="h-3 w-3" />
                      {cat.label}
                      <span className="font-mono text-[9px] opacity-80">
                        {done}/{count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 rounded border-2 border-[#b88a4a] bg-[#e9d2a4] p-0.5">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "hunt", label: "To Unlock" },
                    { id: "unlocked", label: "Sealed" },
                  ] as { id: StatusFilter; label: string }[]
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      playTabClick();
                      setStatus(st.id);
                    }}
                    className={`rounded px-2 py-0.5 font-retro text-[10px] font-bold uppercase ${
                      status === st.id
                        ? "bg-[#2d1a0d] text-amber-300"
                        : "text-[#4a2511] hover:bg-[#fbf0d4]/70"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Scrollable Two-Column Book Pages */}
          <div className="relative z-10 flex-1 overflow-y-auto p-4">
            {filtered.length === 0 ? (
              <div className="py-12 text-center font-retro text-sm font-bold opacity-75">
                No achievements match this filter yet — keep hunting!
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-x-8">
                {filtered.map((ach) => (
                  <div
                    key={ach.id}
                    className={`flex items-start gap-3 rounded border-2 p-3 transition-all ${tierBadge(
                      ach.tier,
                      ach.unlocked,
                    )} ${ach.unlocked ? "shadow-sm" : "opacity-85"}`}
                  >
                    <div
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded border-2 text-lg ${
                        ach.unlocked
                          ? "border-amber-600 bg-[#2d1a0d] shadow"
                          : ach.secret
                            ? "border-purple-700/70 bg-purple-950/85 text-purple-200"
                            : "border-[#8b5426]/60 bg-[#3a2417]/80 grayscale opacity-75"
                      }`}
                    >
                      {ach.unlocked ? (
                        ach.icon
                      ) : ach.secret ? (
                        <HelpCircle className="h-4 w-4 text-purple-300" />
                      ) : (
                        <Lock className="h-4 w-4 text-amber-200/80" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-bold text-sm leading-tight">
                          {ach.secret && !ach.unlocked ? "Secret Feat" : ach.title}
                        </div>
                        <span
                          className={`shrink-0 inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-retro text-[9px] font-bold uppercase ${
                            ach.unlocked
                              ? "bg-emerald-700 text-emerald-50"
                              : ach.secret
                                ? "bg-purple-900 text-purple-200"
                                : "bg-[#2d1a0d]/85 text-amber-200"
                          }`}
                        >
                          {ach.unlocked && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                          {ach.secret && !ach.unlocked ? "SECRET" : ach.tier}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs leading-snug opacity-85">
                        {ach.secret && !ach.unlocked
                          ? `Hint: ${ach.secretHint ?? ach.description}`
                          : ach.description}
                      </p>

                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-sm border border-[#4a2511]/60 bg-[#2d1a0d]/85">
                          <div
                            className={`h-full transition-all duration-500 ${
                              ach.unlocked
                                ? "bg-gradient-to-r from-emerald-500 to-teal-300"
                                : "bg-gradient-to-r from-amber-600 to-amber-400"
                            }`}
                            style={{ width: `${Math.max(ach.pct > 0 ? 6 : 0, ach.pct)}%` }}
                          />
                        </div>
                        <span className="shrink-0 font-mono text-[10px] font-extrabold">
                          {ach.progressLabel}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { BarChart3, Coins, RefreshCw, Skull, Swords } from "lucide-react";
import { useProgression } from "./hooks/useProgression";
import { ArenaStage } from "./components/ArenaStage";
import { NextHitBanner } from "./components/NextHitBanner";
import { QuestsTab } from "./components/QuestsTab";
import { SkillsTab } from "./components/SkillsTab";
import { BossRoadmapTab } from "./components/BossRoadmapTab";
import { EconomyTab } from "./components/EconomyTab";

type TabId = "quests" | "skills" | "bosses" | "economy";

export default function App() {
  const { state, error, lastSyncedAt, refresh } = useProgression();
  const [tab, setTab] = useState<TabId>("quests");
  const [night, setNight] = useState<boolean>(() => {
    try {
      return localStorage.getItem("keitasu_rpg_night") === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("keitasu_rpg_night", night ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [night]);

  const tabs: { id: TabId; label: string; icon: typeof Swords }[] = [
    { id: "quests", label: "Today & Quests", icon: Swords },
    { id: "skills", label: "Skills & Evolution", icon: BarChart3 },
    { id: "bosses", label: "Bosses & Exams", icon: Skull },
    { id: "economy", label: "XP Economy & Simulator", icon: Coins },
  ];

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        night
          ? "bg-gradient-to-b from-[#130e1c] via-[#17131a] to-[#110c0a] text-[#f6e7c8]"
          : "bg-gradient-to-b from-[#2f4534] via-[#263829] to-[#1a261c] text-[#2d1a0d]"
      }`}
    >
      <div className="mx-auto max-w-[1340px] space-y-5 px-4 py-5 sm:px-6">
        {/* Compact Top Game Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded border-2 border-[#d89c56] bg-[#2d1a0d] px-3 py-1.5 font-pixel text-xs text-amber-300 shadow">
              KEITASU RPG
            </div>
            <span className="font-retro text-xs text-amber-100/85">
              Hireable Engineer Progress Mirror
            </span>
          </div>

          <div className="flex items-center gap-2">
            {lastSyncedAt && (
              <span className="rounded border border-[#8b5426] bg-[#24150c]/90 px-2.5 py-1 font-mono text-[11px] text-emerald-300">
                ● Live · {lastSyncedAt}
              </span>
            )}
            <button
              type="button"
              onClick={() => void refresh()}
              className="stardew-tab inline-flex items-center gap-1.5 rounded bg-[#f5e3bc] px-3 py-1 font-retro text-[11px] font-bold text-[#2d1a0d] hover:bg-[#fff0cf]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Sync
            </button>
          </div>
        </header>

        {error && (
          <div className="stardew-panel border-rose-800 p-4 text-sm font-bold text-rose-900">
            Could not load progression state: {error}
          </div>
        )}

        {!state && !error && (
          <div className="stardew-panel p-8 text-center font-pixel text-xs">
            Loading Keitasu's RPG world...
          </div>
        )}

        {state && (
          <>
            <ArenaStage state={state} night={night} onToggleNight={() => setNight((n) => !n)} />
            <NextHitBanner nextHit={state.nextHit} totalXp={state.total} night={night} />

            {/* Stardew Wooden Game-Menu Tabs */}
            <nav className="flex flex-wrap gap-2.5" aria-label="Game Menu">
              {tabs.map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`stardew-tab inline-flex items-center gap-2 rounded px-4 py-2.5 font-retro text-xs font-bold uppercase tracking-wide ${
                      active
                        ? "bg-[#2d1a0d] text-amber-300"
                        : night
                          ? "bg-[#3a2417] text-[#f6e7c8] hover:bg-[#4a2e1d]"
                          : "bg-[#f5e3bc] text-[#2d1a0d] hover:bg-[#fff0cf]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {t.label}
                  </button>
                );
              })}
            </nav>

            {/* Active Tab Content */}
            <main key={tab} className="tab-enter">
              {tab === "quests" && <QuestsTab state={state} night={night} />}
              {tab === "skills" && <SkillsTab state={state} night={night} />}
              {tab === "bosses" && <BossRoadmapTab state={state} night={night} />}
              {tab === "economy" && <EconomyTab state={state} night={night} />}
            </main>
          </>
        )}
      </div>
    </div>
  );
}

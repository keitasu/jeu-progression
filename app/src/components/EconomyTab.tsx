import { useMemo, useState } from "react";
import { Calculator, Coins, Gift, History, RotateCcw, Sparkles } from "lucide-react";
import {
  getHeroTier,
  levelFromTotalXp,
  type ProgressionState,
} from "../types";
import { ARMORY_GEAR, PixelGearIcon } from "../gear";
import { playCoinTick, playTabClick } from "../sound";
import { PixelFrame } from "./PixelFrame";

interface EconomyTabProps {
  state: ProgressionState;
  night: boolean;
}

export function EconomyTab({ state, night }: EconomyTabProps) {
  const openQuests = state.quetes.filter((q) => !q.faite);
  const [simSubIds, setSimSubIds] = useState<string[]>([]);
  const [simQuestIds, setSimQuestIds] = useState<string[]>([]);
  const [simCommits, setSimCommits] = useState(0);
  const [simApps, setSimApps] = useState(0);
  const [simDrills, setSimDrills] = useState(0);
  const [simBoss, setSimBoss] = useState(false);

  const toggleSubtask = (subId: string) => {
    playCoinTick();
    setSimSubIds((prev) => (prev.includes(subId) ? prev.filter((x) => x !== subId) : [...prev, subId]));
  };

  const toggleQuest = (id: string) => {
    playCoinTick();
    const q = openQuests.find((x) => x.id === id);
    const openSubs = (q?.subtasks ?? []).filter((st) => !st.faite);
    if (openSubs.length > 0) {
      const allSelected = openSubs.every((st) => simSubIds.includes(st.id));
      if (allSelected) {
        setSimSubIds((prev) => prev.filter((x) => !openSubs.some((st) => st.id === x)));
      } else {
        setSimSubIds((prev) => [...new Set([...prev, ...openSubs.map((st) => st.id)])]);
      }
      return;
    }
    setSimQuestIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const resetSim = () => {
    playTabClick();
    setSimSubIds([]);
    setSimQuestIds([]);
    setSimCommits(0);
    setSimApps(0);
    setSimDrills(0);
    setSimBoss(false);
  };

  const sim = useMemo(() => {
    let questXp = 0;
    let totalProgress = 0;
    for (const q of state.quetes) {
      if (q.faite) {
        totalProgress += 1;
        continue;
      }
      const subs = q.subtasks ?? [];
      if (subs.length > 0) {
        let doneSubs = 0;
        for (const st of subs) {
          if (st.faite) doneSubs++;
          else if (simSubIds.includes(st.id)) {
            doneSubs++;
            questXp += st.xp;
          }
        }
        totalProgress += doneSubs / subs.length;
      } else if (simQuestIds.includes(q.id)) {
        questXp += q.xp;
        totalProgress += 1;
      }
    }

    const addedXp =
      questXp +
      simCommits * state.xpRules.commit +
      simApps * state.xpRules.application +
      simDrills * state.xpRules.drill +
      (simBoss && !state.boss.battu ? state.xpRules.boss : 0);

    const projectedTotal = state.total + addedXp;
    const proj = levelFromTotalXp(projectedTotal);
    const projTier = getHeroTier(proj.niveau);
    const currentTier = getHeroTier(state.niveau);

    const projectedBossHp =
      state.boss.battu || simBoss
        ? 0
        : state.quetes.length
          ? 100 - Math.round((80 * totalProgress) / state.quetes.length)
          : 100;

    const newlyUnlockedGear = ARMORY_GEAR.filter(
      (g) => g.xpRequired > state.total && g.xpRequired <= projectedTotal,
    );

    return {
      addedXp,
      projectedTotal,
      ...proj,
      projTier,
      tierUpgraded: projTier.tier > currentTier.tier,
      leveledUp: proj.niveau > state.niveau,
      projectedBossHp,
      newlyUnlockedGear,
    };
  }, [simSubIds, simQuestIds, simCommits, simApps, simDrills, simBoss, state]);

  const rules = [
    { action: "OptiCare Git Commit", xp: `+${state.xpRules.commit} XP`, cap: `Max ${state.xpRules.maxCommitsPerDay}/day (auto-tracked)` },
    { action: "Job / Internship Application Sent", xp: `+${state.xpRules.application} XP`, cap: `Max ${state.xpRules.maxAppsPerDay}/day (from suivi.csv)` },
    { action: "Evening Coach Check-in", xp: `+${state.xpRules.recit} XP`, cap: "1/day · preserves streak" },
    { action: "Minimum Day Win (15m + 1 app)", xp: `+${state.xpRules.minimum} XP`, cap: "1/day · anti-crash streak shield" },
    { action: "Full Daily Goal Reached", xp: `+${state.xpRules.objectif} XP`, cap: "1/day · unlocks Daily Reward" },
    { action: "Rebuild Drill (1d / 3d)", xp: `+${state.xpRules.drill} XP`, cap: "Closed-book from blank" },
    { action: "Rebuild Drill Mastery (7d / 21d)", xp: `+${state.xpRules.drillMastery} XP`, cap: "Counts as truly Learned!" },
    { action: "Closed-Book Skills Exam", xp: `+${state.xpRules.exam} XP`, cap: "Calibrates domain levels" },
    { action: "Weekly Quests (Week 1–4)", xp: "+120 to +180 XP", cap: "Deals up to 80 Boss HP" },
    { action: "Weekly Boss Mock Interview", xp: `+${state.xpRules.boss} XP`, cap: "≥ 5/7 cold · breaks final 20 HP" },
  ];

  const rewards = [
    { unlocked: state.butin.jour, title: state.recompenses[0], cond: "Hit today's daily goal" },
    { unlocked: state.butin.semaine, title: state.recompenses[1], cond: "Defeat the weekly boss" },
    { unlocked: state.butin.final, title: state.recompenses[2], cond: "Defeat the final boss" },
  ];

  return (
    <div className="space-y-5">
      {/* Top: Read-Only "What If" XP Simulator */}
      <PixelFrame night={night}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#b88a4a]/60 pb-3">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-amber-600" />
            <h2 className="font-pixel text-[13px]">What-If XP Simulator</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded border border-amber-700/60 bg-amber-500/15 px-2.5 py-0.5 font-retro text-[10px] font-bold">
              PREVIEW ONLY · DOES NOT EDIT REAL XP
            </span>
            <button
              type="button"
              onClick={resetSim}
              className="stardew-tab inline-flex items-center gap-1 rounded bg-[#f5e3bc] px-2.5 py-1 font-retro text-[10px] font-bold text-[#2d1a0d]"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          {/* Controls */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider opacity-75">
              1. Toggle Week {state.boss.n} Quests or Individual Subtasks
            </div>
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {openQuests.map((q) => {
                const openSubs = (q.subtasks ?? []).filter((st) => !st.faite);
                const checked =
                  openSubs.length > 0
                    ? openSubs.every((st) => simSubIds.includes(st.id))
                    : simQuestIds.includes(q.id);
                return (
                  <div
                    key={q.id}
                    className={`rounded p-2 text-xs ${night ? "stardew-inset-dark" : "stardew-inset"} ${
                      checked ? "ring-2 ring-emerald-500" : ""
                    }`}
                  >
                    <label className="flex cursor-pointer items-center justify-between gap-2">
                      <span className="flex items-center gap-2 font-bold">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleQuest(q.id)}
                          className="h-4 w-4 accent-emerald-600"
                        />
                        {q.texte}
                      </span>
                      <span className="shrink-0 font-mono font-bold text-amber-600 dark:text-amber-300">
                        +{q.xp} XP
                      </span>
                    </label>
                    {openSubs.length > 0 && (
                      <div className="mt-1.5 ml-6 space-y-1 border-l border-[#b88a4a]/45 pl-2.5">
                        {openSubs.map((st) => {
                          const subChecked = simSubIds.includes(st.id);
                          return (
                            <label
                              key={st.id}
                              className="flex cursor-pointer items-center justify-between gap-2 text-[11px] opacity-90 hover:opacity-100"
                            >
                              <span className="flex items-center gap-1.5">
                                <input
                                  type="checkbox"
                                  checked={subChecked}
                                  onChange={() => toggleSubtask(st.id)}
                                  className="h-3.5 w-3.5 accent-emerald-500"
                                />
                                {st.texte}
                              </span>
                              <span className="shrink-0 font-mono font-bold text-emerald-600 dark:text-emerald-300">
                                +{st.xp}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
              {openQuests.length === 0 && (
                <div className="text-xs opacity-75">All quests for this week are already complete!</div>
              )}
            </div>

            <div className="pt-1 text-xs font-bold uppercase tracking-wider opacity-75">
              2. Add Hypothetical Daily Reps
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                { label: "Commits", val: simCommits, set: setSimCommits, max: 3, unit: state.xpRules.commit },
                { label: "Job Apps", val: simApps, set: setSimApps, max: 3, unit: state.xpRules.application },
                { label: "Drills", val: simDrills, set: setSimDrills, max: 3, unit: state.xpRules.drill },
              ].map((c) => (
                <div
                  key={c.label}
                  className={`flex items-center justify-between rounded px-2.5 py-2 text-xs ${
                    night ? "stardew-inset-dark" : "stardew-inset"
                  }`}
                >
                  <div>
                    <div className="font-bold">{c.label}</div>
                    <div className="font-mono text-[10px] opacity-75">+{c.unit} XP ea</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => c.set(Math.max(0, c.val - 1))}
                      className="h-6 w-6 rounded border border-[#4a2511] bg-[#2d1a0d] font-bold text-amber-300"
                    >
                      -
                    </button>
                    <span className="w-4 text-center font-mono font-bold">{c.val}</span>
                    <button
                      type="button"
                      onClick={() => c.set(Math.min(c.max, c.val + 1))}
                      className="h-6 w-6 rounded border border-[#4a2511] bg-[#2d1a0d] font-bold text-amber-300"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {!state.boss.battu && (
              <label
                className={`flex cursor-pointer items-center justify-between rounded p-2.5 text-xs ${
                  night ? "stardew-inset-dark" : "stardew-inset"
                } ${simBoss ? "ring-2 ring-amber-400" : ""}`}
              >
                <span className="flex items-center gap-2 font-bold">
                  <input
                    type="checkbox"
                    checked={simBoss}
                    onChange={(e) => setSimBoss(e.target.checked)}
                    className="h-4 w-4 accent-amber-500"
                  />
                  Defeat {state.boss.nom} (Day 7 Mock Interview)
                </span>
                <span className="font-mono font-bold text-amber-600 dark:text-amber-300">
                  +{state.xpRules.boss} XP
                </span>
              </label>
            )}
          </div>

          {/* Live Projected Outcome Card */}
          <div className="flex flex-col justify-between rounded border-2 border-[#4a2511] bg-[#24150c] p-4 text-[#f6e7c8]">
            <div>
              <div className="font-retro text-[11px] uppercase tracking-wider text-amber-300">
                Projected Result
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-pixel text-lg text-amber-300">LV {sim.niveau}</span>
                <span className="font-mono text-sm font-bold text-emerald-300">
                  +{sim.addedXp} XP → {sim.projectedTotal.toLocaleString()} Total
                </span>
              </div>

              <div className="pixel-bar-track mt-2.5 h-4 rounded-sm">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.round((sim.reste / sim.palier) * 100))}%` }}
                />
              </div>
              <div className="mt-1 flex justify-between font-mono text-[11px] text-amber-100/80">
                <span>
                  {sim.reste} / {sim.palier} XP in Lv.{sim.niveau}
                </span>
                <span>Boss HP: {sim.projectedBossHp}/100</span>
              </div>

              {sim.newlyUnlockedGear.length > 0 && (
                <div className="mt-3 rounded border border-amber-400/50 bg-amber-950/50 p-2.5 text-xs">
                  <div className="font-retro text-[10px] font-bold uppercase text-amber-300">
                    New Gear Unlocked ({sim.newlyUnlockedGear.length})
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {sim.newlyUnlockedGear.map((g) => (
                      <span
                        key={g.id}
                        className="inline-flex items-center gap-1 rounded border border-amber-400/50 bg-[#2d1a0d] px-2 py-0.5 font-bold text-amber-100"
                      >
                        <PixelGearIcon artKey={g.artKey} className="h-4 w-4" />
                        {g.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {(sim.leveledUp || sim.tierUpgraded) && (
                <div className="mt-3 flex items-center gap-2 rounded border border-emerald-500/60 bg-emerald-950/70 p-2.5 text-xs text-emerald-200">
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
                  <div>
                    {sim.tierUpgraded ? (
                      <>
                        <strong>EVOLUTION UNLOCKED!</strong> Evolves Keitasu into{" "}
                        <strong>
                          Tier {sim.projTier.tier}: {sim.projTier.title}
                        </strong>
                        !
                      </>
                    ) : (
                      <>
                        <strong>LEVEL UP!</strong> Reaches Level {sim.niveau}!
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center gap-3 border-t border-amber-900/60 pt-3">
              <img
                src={sim.projTier.sprite}
                alt={sim.projTier.title}
                className="pixelated h-16 w-16 object-contain"
              />
              <div className="text-xs">
                <div className="font-retro font-bold text-amber-300">
                  Tier {sim.projTier.tier} · {sim.projTier.title}
                </div>
                <div className="mt-0.5 text-[11px] text-amber-100/75">
                  Toggle quests on the left to see exactly how fast you can evolve!
                </div>
              </div>
            </div>
          </div>
        </div>
      </PixelFrame>

      {/* Bottom: XP Rules Table + Rewards & Recent XP Log */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <PixelFrame night={night}>
          <div className="flex items-center gap-2 border-b-2 border-[#b88a4a]/60 pb-3">
            <Coins className="h-5 w-5 text-amber-500" />
            <h2 className="font-pixel text-[13px]">Transparent XP Rules</h2>
          </div>

          <div className="mt-3 divide-y divide-[#b88a4a]/35 text-xs">
            {rules.map((r) => (
              <div key={r.action} className="flex items-center justify-between gap-3 py-2">
                <div>
                  <div className="font-bold">{r.action}</div>
                  <div className="opacity-75">{r.cap}</div>
                </div>
                <span className="shrink-0 rounded bg-[#2d1a0d] px-2 py-0.5 font-mono font-bold text-amber-300">
                  {r.xp}
                </span>
              </div>
            ))}
          </div>
        </PixelFrame>

        <div className="space-y-5">
          <PixelFrame night={night}>
            <div className="flex items-center gap-2 border-b-2 border-[#b88a4a]/60 pb-2.5">
              <Gift className="h-5 w-5 text-amber-500" />
              <h2 className="font-pixel text-[12px]">Real-Life Reward Chests</h2>
            </div>

            <div className="mt-3 space-y-2.5 text-xs">
              {rewards.map((r) => (
                <div
                  key={r.title}
                  className={`rounded p-3 ${night ? "stardew-inset-dark" : "stardew-inset"} ${
                    r.unlocked ? "border-l-4 border-l-emerald-500" : ""
                  }`}
                >
                  <div className="font-bold text-sm">{r.title}</div>
                  <div
                    className={`mt-0.5 font-retro text-[10px] font-bold uppercase ${
                      r.unlocked ? "text-emerald-600 dark:text-emerald-400" : "opacity-75"
                    }`}
                  >
                    {r.unlocked ? "UNLOCKED — ENJOY GUILT-FREE!" : r.cond}
                  </div>
                </div>
              ))}
            </div>
          </PixelFrame>

          <PixelFrame night={night}>
            <div className="flex items-center gap-2 border-b-2 border-[#b88a4a]/60 pb-2.5">
              <History className="h-5 w-5 text-amber-500" />
              <h2 className="font-pixel text-[12px]">Recent XP Ledger</h2>
            </div>

            <div className="mt-3 space-y-1.5 text-xs">
              {state.derniers.map((g, i) => (
                <div
                  key={`${g.date}-${g.texte}-${i}`}
                  className={`flex items-center justify-between gap-2 rounded px-2.5 py-1.5 ${
                    night ? "stardew-inset-dark" : "stardew-inset"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate font-bold">{g.texte}</div>
                    <div className="font-mono text-[10px] opacity-70">{g.date} · {g.domaine}</div>
                  </div>
                  <span className="shrink-0 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    +{g.xp} XP
                  </span>
                </div>
              ))}
            </div>
          </PixelFrame>
        </div>
      </div>
    </div>
  );
}

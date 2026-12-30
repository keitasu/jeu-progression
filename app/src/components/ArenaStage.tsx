import { useEffect, useState, type CSSProperties } from "react";
import { Flame, Lock, Moon, Shield, Sparkles, Sun, Swords, Trophy, Zap } from "lucide-react";
import {
  bossSpritePath,
  getHeroTier,
  getNextHeroTier,
  xpForLevel,
  type ProgressionState,
} from "../types";
import {
  ARMORY_GEAR,
  PixelGearIcon,
  getEquippedBySlot,
  getNextGearUnlock,
  getUnlockedGear,
  rarityStyle,
  type GearSlot,
} from "../gear";
import {
  CAMP_TROPHIES,
  HERO_AURAS,
  HERO_TITLES,
  PixelTrophyIcon,
} from "../cosmetics";
import { playCoinTick, playSlashHit, playTabClick } from "../sound";

const HIT_SPARKS = [
  { sx: "-26px", sy: "-28px", color: "#fde047" },
  { sx: "28px", sy: "-22px", color: "#67e8f9" },
  { sx: "-22px", sy: "18px", color: "#fb923c" },
  { sx: "24px", sy: "20px", color: "#fde047" },
];

const AMBIENT_MOTES = [
  { left: "14%", bottom: "26%", size: 5, dur: "6.5s", delay: "0s" },
  { left: "26%", bottom: "38%", size: 4, dur: "8.2s", delay: "1.4s" },
  { left: "38%", bottom: "22%", size: 6, dur: "7.1s", delay: "2.3s" },
  { left: "49%", bottom: "32%", size: 4, dur: "6.0s", delay: "0.7s" },
  { left: "61%", bottom: "24%", size: 5, dur: "7.8s", delay: "3.1s" },
  { left: "73%", bottom: "36%", size: 4, dur: "6.8s", delay: "1.9s" },
  { left: "84%", bottom: "28%", size: 5, dur: "8.6s", delay: "0.4s" },
  { left: "44%", bottom: "44%", size: 3, dur: "7.4s", delay: "2.8s" },
];

interface ArenaStageProps {
  state: ProgressionState;
  night: boolean;
  onToggleNight: () => void;
  onOpenChronicle?: () => void;
  chronicleProgress?: string;
}

export function ArenaStage({
  state,
  night,
  onToggleNight,
  onOpenChronicle,
  chronicleProgress,
}: ArenaStageProps) {
  const [lunging, setLunging] = useState(false);
  const [bossHit, setBossHit] = useState(false);
  const [popKey, setPopKey] = useState(0);
  const [viewMode, setViewMode] = useState<"mini" | "major">("mini");
  const [selectedAuraId, setSelectedAuraId] = useState<string>(() => {
    try {
      return localStorage.getItem("keitasu_rpg_aura") || "mist";
    } catch {
      return "mist";
    }
  });
  const [selectedTitleId, setSelectedTitleId] = useState<string>(() => {
    try {
      return localStorage.getItem("keitasu_rpg_title") || "initiate";
    } catch {
      return "initiate";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("keitasu_rpg_aura", selectedAuraId);
      localStorage.setItem("keitasu_rpg_title", selectedTitleId);
    } catch {
      /* ignore */
    }
  }, [selectedAuraId, selectedTitleId]);

  const activeAura =
    HERO_AURAS.find((a) => a.id === selectedAuraId && a.isUnlocked(state)) ?? HERO_AURAS[0];
  const unlockedTitles = HERO_TITLES.filter((t) => t.isUnlocked(state));
  const activeTitle =
    unlockedTitles.find((t) => t.id === selectedTitleId) ?? unlockedTitles[0] ?? HERO_TITLES[0];
  const nextLockedTitle = HERO_TITLES.find((t) => !t.isUnlocked(state)) ?? null;
  const cycleTitle = () => {
    if (unlockedTitles.length <= 1) return;
    playCoinTick();
    const idx = unlockedTitles.findIndex((t) => t.id === activeTitle.id);
    const next = unlockedTitles[(idx + 1) % unlockedTitles.length];
    setSelectedTitleId(next.id);
  };

  const activeMini = state.activeMiniBoss;
  const showingMini = Boolean(activeMini && viewMode === "mini");
  const activeWeek = state.semaines[state.boss.n - 1];

  const tier = getHeroTier(state.niveau);
  const nextTier = getNextHeroTier(state.niveau);
  const xpPct = Math.min(100, Math.round((state.reste / state.palier) * 100));
  const targetName = showingMini && activeMini ? activeMini.nom : state.boss.nom;
  const targetSprite = showingMini && activeMini ? activeMini.sprite : state.boss.sprite;
  const targetHp = showingMini && activeMini ? activeMini.pv : state.boss.pv;
  const targetDefeated = showingMini && activeMini ? activeMini.battu : state.boss.battu;
  const bossPct = Math.max(0, Math.min(100, targetHp));
  const doneQuests = state.quetes.filter((q) => q.faite).length;

  const xpToNextTier = nextTier ? Math.max(0, xpForLevel(nextTier.minLevel) - state.total) : 0;
  const nextGear = getNextGearUnlock(state.total);
  const unlockedGear = getUnlockedGear(state.total);
  const equipped = getEquippedBySlot(state.total);
  const prevGearXp = unlockedGear.length > 0 ? unlockedGear[unlockedGear.length - 1].xpRequired : 0;
  const gearPct = nextGear
    ? Math.min(100, Math.max(6, Math.round(((state.total - prevGearXp) / Math.max(1, nextGear.xpRequired - prevGearXp)) * 100)))
    : 100;
  const nextHitDmg = state.nextHit.bossDamage > 0 ? `-${state.nextHit.bossDamage} HP` : `+${state.nextHit.xp} XP`;

  const triggerPreviewStrike = () => {
    if (lunging) return;
    playSlashHit();
    setLunging(true);
    setPopKey((k) => k + 1);
    window.setTimeout(() => setBossHit(true), 210);
    window.setTimeout(() => setBossHit(false), 720);
    window.setTimeout(() => setLunging(false), 680);
  };

  const fightLabel = state.boss.battu
    ? "DEFEATED"
    : state.boss.combat < state.aujourdhui
      ? "BOSS OVERDUE"
      : state.boss.combat === state.aujourdhui
        ? "BOSS FIGHT TODAY"
        : `FIGHT ${new Date(`${state.boss.combat}T12:00:00`).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }).toUpperCase()}`;

  return (
    <section
      className={`relative overflow-hidden rounded-md border-4 border-[#4a2511] ${bossHit ? "arena-shake" : ""}`}
      style={{
        boxShadow:
          "inset 0 0 0 3px #d89c56, 0 10px 0 rgba(28, 14, 6, 0.35), 0 14px 28px rgba(0, 0, 0, 0.4)",
      }}
    >
      {/* Bespoke 16-bit Pixel Art Backdrop */}
      <img
        src={night ? "/assets/bg-night.png" : "/assets/bg-day.png"}
        alt="Pixel RPG Valley Clearing"
        className="pixelated absolute inset-0 h-full w-full object-cover object-bottom select-none pointer-events-none transition-opacity duration-500"
      />
      <div
        className={`absolute inset-0 pointer-events-none ${
          night
            ? "bg-gradient-to-b from-[#0b1024]/55 via-transparent to-[#0d1612]/45"
            : "bg-gradient-to-b from-[#20140a]/25 via-transparent to-[#1d2b14]/30"
        }`}
      />

      {/* Ambient Stardew Fireflies (Night) / Sunlit Pollen Motes (Day) */}
      <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden="true">
        {AMBIENT_MOTES.map((m, idx) => (
          <span
            key={idx}
            className="ambient-mote"
            style={
              {
                left: m.left,
                bottom: m.bottom,
                width: `${m.size}px`,
                height: `${m.size}px`,
                backgroundColor: night ? "#fde047" : "#fef3c7",
                boxShadow: night
                  ? "0 0 8px 2px rgba(250, 204, 21, 0.85)"
                  : "0 0 6px 1px rgba(254, 243, 199, 0.75)",
                "--dur": m.dur,
                "--delay": m.delay,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Top Floating Controls Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded border-2 border-[#4a2511] bg-[#2d1a0d]/90 px-2.5 py-1 font-retro text-[11px] uppercase tracking-wider text-amber-300 shadow">
            <Flame className="h-3.5 w-3.5 text-orange-400" />
            {state.serie > 0 ? `${state.serie}-Day Streak` : "Start Streak Today"}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded border-2 border-[#4a2511] bg-[#2d1a0d]/90 px-2.5 py-1 font-retro text-[11px] uppercase tracking-wider text-emerald-300 shadow">
            <Zap className="h-3.5 w-3.5 text-emerald-400" />
            Today: +{state.xpJour} XP
          </span>
          {!state.sources.opticareAvailable && (
            <span
              title="External F: drive not connected"
              className="inline-flex items-center gap-1 rounded border-2 border-amber-700 bg-amber-950/90 px-2 py-1 font-mono text-[11px] text-amber-200"
            >
              {state.sources.opticareCached ? "F: offline (cached commits)" : "F: offline"}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleNight}
          className="stardew-tab inline-flex items-center gap-1.5 rounded bg-[#f5e3bc] px-3 py-1 font-retro text-[11px] font-bold uppercase text-[#2d1a0d] hover:bg-[#fff0cf]"
        >
          {night ? <Sun className="h-3.5 w-3.5 text-amber-600" /> : <Moon className="h-3.5 w-3.5 text-indigo-700" />}
          {night ? "Day Mode" : "Campfire Night"}
        </button>
      </div>

      {/* Main 3-Column Stage: Hero Card | Living Pixel Clearing | Boss Card */}
      <div className="relative z-10 grid grid-cols-1 items-end gap-4 px-5 pb-5 pt-4 lg:grid-cols-[minmax(0,320px)_1fr_minmax(0,320px)]">
        {/* Left: Hero Status Card */}
        <div className={`${night ? "stardew-panel-dark" : "stardew-panel"} p-4 self-start`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-pixel text-[13px] tracking-tight">{state.joueur}</div>
              <div className={`mt-1 font-retro text-[11px] font-bold uppercase ${night ? "text-emerald-300" : "text-emerald-800"}`}>
                Tier {tier.tier} · {tier.title}
              </div>
            </div>
            <span className="rounded border-2 border-[#4a2511] bg-[#2d1a0d] px-2 py-1 font-pixel text-[11px] text-amber-300">
              LV {state.niveau}
            </span>
          </div>

          <div className="mt-3">
            <div className="flex justify-between font-mono text-xs font-bold">
              <span>{state.reste.toLocaleString()} / {state.palier.toLocaleString()} XP</span>
              <span className={night ? "text-amber-300" : "text-amber-900"}>{state.total.toLocaleString()} Total</span>
            </div>
            <div className="pixel-bar-track mt-1.5 h-5 rounded-sm">
              <div
                className="bar-sheen h-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300 transition-all duration-700"
                style={{ width: `${xpPct}%` }}
              />
            </div>
          </div>

          {/* Equipped 4-Slot Gear Loadout + Next Micro-Unlock Bar */}
          <div className={`mt-3 rounded p-2.5 text-xs ${night ? "stardew-inset-dark" : "stardew-inset"}`}>
            <div className="flex items-center justify-between font-retro text-[10px] font-bold uppercase tracking-wider opacity-80">
              <span>Equipped Gear</span>
              <span>
                {unlockedGear.length}/{ARMORY_GEAR.length} unlocked
              </span>
            </div>

            <div className="mt-1.5 grid grid-cols-4 gap-1.5">
              {(["weapon", "shield", "armor", "relic"] as GearSlot[]).map((slot) => {
                const item = equipped[slot];
                return (
                  <div
                    key={slot}
                    title={item ? `${item.name} — ${item.perk}` : `Empty ${slot} slot`}
                    className={`flex flex-col items-center justify-center rounded border-2 p-1 ${
                      item ? rarityStyle(item.rarity) : "border-dashed border-[#8b5426]/45 bg-black/10 opacity-55"
                    }`}
                  >
                    {item ? (
                      <PixelGearIcon artKey={item.artKey} className="h-7 w-7" />
                    ) : (
                      <span className="flex h-7 items-center font-retro text-[9px] uppercase">
                        {slot.slice(0, 3)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {nextGear ? (
              <div className="mt-2 border-t border-[#b88a4a]/35 pt-2">
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <PixelGearIcon artKey={nextGear.artKey} locked className="h-5 w-5 shrink-0" />
                    <span className="truncate font-bold">{nextGear.name}</span>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] font-bold text-amber-600 dark:text-amber-300">
                    {nextGear.xpRequired - state.total} XP
                  </span>
                </div>
                <div className="pixel-bar-track mt-1 h-2.5 rounded-sm">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-600 to-cyan-400 transition-all duration-500"
                    style={{ width: `${gearPct}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="mt-2 text-[11px] font-bold text-emerald-500">All {ARMORY_GEAR.length} Armory Relics Unlocked!</div>
            )}

            {nextTier && (
              <div className={`mt-1.5 text-[10px] opacity-80 ${night ? "text-amber-200" : "text-amber-950"}`}>
                Next Class: <strong>{xpToNextTier} XP</strong> → Tier {nextTier.tier} ({nextTier.title})
              </div>
            )}

            {/* Unlockable Hero Aura Selector */}
            <div className="mt-2 border-t border-[#b88a4a]/35 pt-2">
              <div className="flex items-center justify-between font-retro text-[9px] font-bold uppercase opacity-75">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-amber-500" />
                  Aura: {activeAura.name}
                </span>
                <span>
                  {HERO_AURAS.filter((a) => a.isUnlocked(state)).length}/{HERO_AURAS.length}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-1.5">
                {HERO_AURAS.map((aura) => {
                  const unlocked = aura.isUnlocked(state);
                  const equippedAura = activeAura.id === aura.id;
                  return (
                    <button
                      key={aura.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => {
                        if (!unlocked) return;
                        playCoinTick();
                        setSelectedAuraId(aura.id);
                      }}
                      title={
                        unlocked
                          ? `Equip ${aura.name} (${aura.unlockLabel})`
                          : `Locked: ${aura.name} — Unlock at ${aura.unlockLabel}`
                      }
                      className={`relative flex h-6 w-6 items-center justify-center rounded-full border-2 transition-transform ${
                        equippedAura
                          ? "scale-110 border-amber-300 ring-2 ring-amber-400/70"
                          : unlocked
                            ? "border-[#4a2511] hover:scale-110"
                            : "cursor-not-allowed border-[#4a2511]/50 opacity-45"
                      }`}
                      style={{ backgroundColor: aura.ringColor }}
                    >
                      {!unlocked && <Lock className="h-3 w-3 text-[#2d1a0d]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Center: Hero vs Boss Pixel Clearing + Unlockable Camp Trophies */}
        <div className="relative flex flex-col items-center justify-end pb-1 pt-6">
          <div className="relative flex min-h-[210px] items-end justify-center gap-8 sm:gap-16">
            {/* Hero Sprite (interactive preview lunge on click) */}
            <button
              type="button"
              onClick={triggerPreviewStrike}
              title="Click Keitasu to preview your next attack!"
              className="group relative flex flex-col items-center focus:outline-none"
            >
              {/* Equipped Hero Aura Glow */}
              <div
                className="hero-aura-ring pointer-events-none absolute bottom-8 h-32 w-32 rounded-full blur-md"
                style={{
                  background: `radial-gradient(circle, ${activeAura.color} 0%, transparent 72%)`,
                }}
              />
              <img
                src={tier.sprite}
                alt={`${state.joueur} — ${tier.title}`}
                className={`pixelated sprite-breathe-hero relative z-10 h-36 w-36 sm:h-40 sm:w-40 object-contain drop-shadow-[0_6px_0_rgba(0,0,0,0.4)] select-none transition-transform group-hover:scale-105 ${
                  lunging ? "hero-lunge" : ""
                }`}
              />
              <div className="shadow-hero -mt-3 h-4 w-24 rounded-full bg-black/50" />
              <span className="mt-1.5 rounded border-2 border-[#4a2511] bg-[#2d1a0d]/90 px-2.5 py-0.5 font-retro text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                {state.joueur}
              </span>
            </button>

            {/* Center VS Emblem (also triggers lunge preview) */}
            <div className="mb-14 hidden sm:flex flex-col items-center">
              <button
                type="button"
                onClick={triggerPreviewStrike}
                title="Preview Hero Strike"
                className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-amber-400 bg-[#2d1a0d]/90 text-amber-300 shadow-lg transition-transform hover:scale-110 active:scale-95"
              >
                <Swords className="h-5 w-5" />
              </button>
            </div>

            {/* Boss / Active Mini-Boss Sprite */}
            <button
              type="button"
              onClick={triggerPreviewStrike}
              title={`Click ${targetName} to preview next quest hit`}
              className="group relative flex flex-col items-center focus:outline-none"
            >
              {/* Ominous Ground Glow */}
              {!targetDefeated && (
                <div
                  className="hero-aura-ring pointer-events-none absolute bottom-7 h-28 w-32 rounded-full blur-md"
                  style={{
                    background: showingMini
                      ? "radial-gradient(circle, rgba(245, 158, 11, 0.42) 0%, transparent 72%)"
                      : "radial-gradient(circle, rgba(225, 29, 72, 0.35) 0%, transparent 72%)",
                  }}
                />
              )}

              {/* Slash Flash & Floating Next-Hit Preview */}
              {bossHit && (
                <>
                  <svg
                    key={`slash-${popKey}`}
                    viewBox="0 0 64 64"
                    className="slash-arc pointer-events-none absolute -left-4 top-6 z-20 h-28 w-28"
                    aria-hidden="true"
                  >
                    <path
                      d="M8 52 Q28 24 56 8"
                      fill="none"
                      stroke="#67e8f9"
                      strokeWidth="6"
                      strokeLinecap="square"
                    />
                    <path
                      d="M12 50 Q30 26 52 12"
                      fill="none"
                      stroke="#fef08a"
                      strokeWidth="2.5"
                      strokeLinecap="square"
                    />
                  </svg>
                  <span
                    key={`pop-${popKey}`}
                    className="float-pop pointer-events-none absolute left-1/2 top-2 z-20 whitespace-nowrap font-pixel text-sm text-amber-300 drop-shadow-[0_3px_0_#2d1a0d]"
                  >
                    {targetDefeated ? "CLEARED!" : nextHitDmg}
                  </span>
                  {HIT_SPARKS.map((sp, i) => (
                    <span
                      key={`spark-${popKey}-${i}`}
                      className="hit-spark pointer-events-none absolute left-1/2 top-1/2 z-20 h-2.5 w-2.5 rounded-sm"
                      style={
                        {
                          backgroundColor: sp.color,
                          "--sx": sp.sx,
                          "--sy": sp.sy,
                        } as CSSProperties
                      }
                      aria-hidden="true"
                    />
                  ))}
                </>
              )}

              <img
                src={bossSpritePath(targetSprite)}
                alt={targetName}
                className={`pixelated sprite-breathe-boss relative z-10 object-contain drop-shadow-[0_6px_0_rgba(0,0,0,0.45)] select-none ${
                  showingMini ? "h-32 w-32 sm:h-36 sm:w-36" : "h-40 w-40 sm:h-44 sm:w-44"
                } ${targetDefeated ? "opacity-35 grayscale" : ""} ${bossHit ? "boss-recoil" : ""}`}
              />
              {targetDefeated && (
                <span className="absolute top-12 z-20 -rotate-12 rounded border-2 border-amber-300 bg-[#2d1a0d] px-2.5 py-1 font-pixel text-[10px] text-amber-300 shadow-lg">
                  DEFEATED
                </span>
              )}
              <div className="shadow-boss -mt-3 h-4 w-28 rounded-full bg-black/55" />
              <span
                className={`mt-1.5 rounded border-2 border-[#4a2511] bg-[#2d1a0d]/90 px-2.5 py-0.5 font-retro text-[10px] font-bold uppercase tracking-wider ${
                  showingMini ? "text-amber-300" : "text-rose-300"
                }`}
              >
                {showingMini ? `MINI-BOSS · ${targetName}` : targetName}
              </span>
            </button>
          </div>

          {/* Clearing Camp Trophies & Equipped Guild Title Strip */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 rounded border-2 border-[#4a2511] bg-[#24150c]/85 px-3 py-1.5 shadow-lg">
            <button
              type="button"
              onClick={cycleTitle}
              title={
                unlockedTitles.length > 1
                  ? `Click to switch title (${unlockedTitles.length}/${HERO_TITLES.length} unlocked)`
                  : nextLockedTitle
                    ? `Next Title: "${nextLockedTitle.label}" unlocks at ${nextLockedTitle.unlockLabel}`
                    : "All titles unlocked!"
              }
              className="inline-flex items-center gap-1.5 rounded border border-amber-400/50 bg-[#2d1a0d] px-2 py-0.5 font-retro text-[10px] font-bold uppercase text-amber-300 hover:bg-[#3a2417]"
            >
              <Trophy className="h-3 w-3 text-amber-400" />
              {activeTitle.label}
            </button>

            <div className="h-4 w-px bg-[#8b5426]/50" aria-hidden="true" />

            <div className="flex items-center gap-1.5">
              {CAMP_TROPHIES.map((tr) => {
                const unlocked = tr.isUnlocked(state);
                return (
                  <div
                    key={tr.id}
                    title={unlocked ? `${tr.name} — Unlocked!` : `Locked Camp Trophy: ${tr.name} (${tr.unlockLabel})`}
                    className={`flex h-8 w-8 items-center justify-center rounded border ${
                      unlocked
                        ? "trophy-flicker border-amber-400/70 bg-amber-500/15"
                        : "border-dashed border-[#8b5426]/45 bg-black/25"
                    }`}
                  >
                    <PixelTrophyIcon artKey={tr.artKey} locked={!unlocked} className="h-6 w-6" />
                  </div>
                );
              })}
            </div>

            {onOpenChronicle && (
              <>
                <div className="h-4 w-px bg-[#8b5426]/50" aria-hidden="true" />
                <button
                  type="button"
                  onClick={onOpenChronicle}
                  title="Open The Grand Chronicle Tome of Achievements"
                  className="inline-flex items-center gap-1.5 rounded border border-purple-400/60 bg-purple-950/75 px-2 py-1 font-retro text-[10px] font-bold uppercase text-amber-200 transition-transform hover:scale-105 hover:bg-purple-900/80"
                >
                  <PixelGearIcon artKey="tome" className="h-4 w-4 shrink-0" />
                  <span>Tome</span>
                  {chronicleProgress && (
                    <span className="font-mono text-[9px] text-emerald-300">{chronicleProgress}</span>
                  )}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right: Active Mini-Boss / Major Boss Stakes Card */}
        <div className={`${night ? "stardew-panel-dark" : "stardew-panel"} p-4 self-start`}>
          {activeMini && (
            <div className="mb-2.5 grid grid-cols-2 gap-1 rounded border-2 border-[#4a2511] bg-[#2d1a0d]/85 p-1">
              <button
                type="button"
                onClick={() => {
                  playTabClick();
                  setViewMode("mini");
                }}
                className={`rounded py-1 font-retro text-[10px] font-bold uppercase transition-colors ${
                  showingMini ? "bg-amber-400 text-[#2d1a0d]" : "text-amber-200/80 hover:text-amber-100"
                }`}
              >
                Mini-Boss
              </button>
              <button
                type="button"
                onClick={() => {
                  playTabClick();
                  setViewMode("major");
                }}
                className={`rounded py-1 font-retro text-[10px] font-bold uppercase transition-colors ${
                  !showingMini ? "bg-rose-600 text-white" : "text-amber-200/80 hover:text-amber-100"
                }`}
              >
                Week {state.boss.n} Boss
              </button>
            </div>
          )}

          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-pixel text-[12px] leading-snug">{targetName}</div>
              <div
                className={`mt-1 font-retro text-[11px] font-bold uppercase ${
                  showingMini
                    ? night
                      ? "text-amber-300"
                      : "text-amber-800"
                    : night
                      ? "text-rose-300"
                      : "text-rose-800"
                }`}
              >
                {showingMini ? `Week ${state.boss.n} Mini-Boss` : `Week ${state.boss.n} Major Boss`}
              </div>
            </div>
            <span className="rounded border-2 border-[#4a2511] bg-rose-950 px-2 py-1 font-retro text-[10px] font-bold text-rose-200">
              {showingMini && activeMini ? `+${activeMini.bonusXp} XP` : fightLabel}
            </span>
          </div>

          <div className="mt-3">
            <div className="flex justify-between font-mono text-xs font-bold">
              <span>{targetHp} / 100 HP</span>
              <span className="opacity-75">
                {showingMini && activeMini
                  ? `${activeMini.quetesDone}/${activeMini.quetesTotal} quests`
                  : `${doneQuests}/${state.quetes.length} quests`}
              </span>
            </div>
            <div className="pixel-bar-track relative mt-1.5 h-5 rounded-sm">
              <div
                className={`bar-sheen h-full transition-all duration-700 ${
                  showingMini
                    ? "bg-gradient-to-r from-amber-700 via-orange-500 to-amber-400"
                    : "bg-gradient-to-r from-red-800 via-red-600 to-rose-500"
                }`}
                style={{ width: `${bossPct}%` }}
              />
              {!showingMini && (
                <div
                  title="Final 20 HP can only be broken by passing the Day 7 Mock Interview / Live Demo"
                  className="absolute inset-y-0 left-0 w-[20%] border-r-2 border-amber-300/90 bg-amber-400/15 pointer-events-none"
                />
              )}
            </div>
          </div>

          {/* Week Chapter Gate Progress (Mini-Boss 1 -> Mini-Boss 2 -> Major Boss) */}
          {activeWeek && activeWeek.miniBosses.length > 0 && (
            <div className={`mt-3 rounded p-2.5 text-xs ${night ? "stardew-inset-dark" : "stardew-inset"}`}>
              <div className="flex items-center justify-between font-retro text-[10px] font-bold uppercase opacity-80">
                <span>Week {state.boss.n} Gate Path</span>
                <Shield className="h-3.5 w-3.5 text-amber-500" />
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 text-[10px] font-retro font-bold">
                {activeWeek.miniBosses.map((mb) => (
                  <span
                    key={mb.id}
                    className={`flex-1 truncate rounded px-1.5 py-1 text-center ${
                      mb.battu
                        ? "bg-emerald-700 text-emerald-50"
                        : mb.active
                          ? "bg-amber-500 text-[#2d1a0d]"
                          : "bg-black/20 opacity-60"
                    }`}
                    title={mb.nom}
                  >
                    {mb.battu ? "✓ " : mb.locked ? "🔒 " : "⚔ "}
                    {mb.nom.replace(/^The\s+/i, "")}
                  </span>
                ))}
                <span
                  className={`flex-1 truncate rounded px-1.5 py-1 text-center ${
                    state.boss.battu
                      ? "bg-emerald-700 text-emerald-50"
                      : !activeMini
                        ? "bg-rose-700 text-white"
                        : "bg-black/20 opacity-60"
                  }`}
                  title={state.boss.nom}
                >
                  {state.boss.battu ? "🏆 " : !activeMini ? "⚔ " : "🔒 "}
                  Boss
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

import { Award, Lock, Sparkles } from "lucide-react";
import {
  HERO_TIERS,
  domainBadgeClass,
  getHeroTier,
  xpForLevel,
  type ProgressionState,
} from "../types";
import { ARMORY_GEAR, PixelGearIcon, rarityStyle } from "../gear";
import { PixelFrame } from "./PixelFrame";

interface SkillsTabProps {
  state: ProgressionState;
  night: boolean;
}

export function SkillsTab({ state, night }: SkillsTabProps) {
  const activeTier = getHeroTier(state.niveau);
  const domains = state.domaines;
  const N = Math.max(3, domains.length);
  const maxVal = Math.max(5, ...domains.map((d) => Math.ceil(d.valeur)));
  const point = (i: number, r: number): [number, number] => {
    const a = -Math.PI / 2 + i * ((2 * Math.PI) / N);
    return [195 + r * Math.cos(a), 156 + r * Math.sin(a)];
  };
  const poly = (fn: (d: (typeof domains)[number]) => number) =>
    domains.map((d, i) => point(i, fn(d)).join(",")).join(" ");

  const weakest = [...domains].sort((a, b) => a.xp - b.xp)[0];

  return (
    <div className="space-y-5">
      {/* Top Row: 6 Domain Skill Bars + Hexagon Radar */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <PixelFrame night={night}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#b88a4a]/60 pb-3">
            <h2 className="font-pixel text-[13px]">6 Skill Domains</h2>
            {weakest && (
              <span className="rounded border border-rose-900 bg-rose-800 px-2.5 py-0.5 font-retro text-[10px] font-bold text-rose-50">
                PRIORITY GAP: {weakest.nom.toUpperCase()}
              </span>
            )}
          </div>

          <div className="mt-4 space-y-3.5">
            {domains.map((d) => {
              const pct = Math.min(100, Math.round((d.reste / d.palier) * 100));
              const isWeakest = weakest && d.nom === weakest.nom;
              return (
                <div key={d.nom} className={`rounded p-3 ${night ? "stardew-inset-dark" : "stardew-inset"}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded border px-2 py-0.5 font-retro text-[10px] font-bold uppercase ${domainBadgeClass(
                          d.nom,
                        )}`}
                      >
                        {d.nom}
                      </span>
                      {isWeakest && (
                        <span className="font-retro text-[10px] font-bold text-rose-600 dark:text-rose-400">
                          ← Needs reps!
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-xs font-bold">
                      Lv.{d.niveau} · <span className="opacity-80">{d.reste}/{d.palier} XP</span>
                    </div>
                  </div>
                  <div className="pixel-bar-track mt-2 h-3.5 rounded-sm">
                    <div
                      className={`h-full transition-all duration-700 ${
                        isWeakest
                          ? "bg-gradient-to-r from-rose-700 to-rose-400"
                          : "bg-gradient-to-r from-emerald-700 via-emerald-500 to-teal-400"
                      }`}
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </PixelFrame>

        <PixelFrame night={night} className="flex flex-col justify-between">
          <div className="flex items-center justify-between border-b-2 border-[#b88a4a]/60 pb-3">
            <h2 className="font-pixel text-[13px]">Skill Radar</h2>
            <span className="rounded border-2 border-[#4a2511] bg-[#2d1a0d] px-2 py-0.5 font-retro text-[11px] font-bold text-amber-300">
              AVG LV {(domains.reduce((s, d) => s + d.valeur, 0) / N).toFixed(1)}
            </span>
          </div>

          <svg viewBox="0 0 390 312" className="mx-auto my-2 w-full max-w-[390px]" role="img" aria-label="Skill radar">
            {Array.from({ length: maxVal }, (_, idx) => (
              <polygon
                key={idx}
                points={poly(() => ((idx + 1) * 108) / maxVal)}
                fill={idx % 2 === 1 ? "rgba(184, 138, 74, 0.08)" : "none"}
                stroke="#b88a4a"
                strokeOpacity="0.65"
              />
            ))}
            {domains.map((_, i) => {
              const p = point(i, 108);
              return (
                <line
                  key={i}
                  x1={195}
                  y1={156}
                  x2={p[0]}
                  y2={p[1]}
                  stroke="#b88a4a"
                  strokeOpacity="0.45"
                />
              );
            })}
            <polygon
              points={poly((d) => (d.valeur * 108) / maxVal)}
              fill="rgba(16, 185, 129, 0.42)"
              stroke="#10b981"
              strokeWidth="3"
            />
            {domains.map((d, i) => {
              const p = point(i, (d.valeur * 108) / maxVal);
              return (
                <circle key={d.nom} cx={p[0]} cy={p[1]} r={4.5} fill="#10b981" stroke="#fbf0d4" strokeWidth={1.5} />
              );
            })}
            {domains.map((d, i) => {
              const p = point(i, 122);
              const anchor = Math.abs(p[0] - 195) < 8 ? "middle" : p[0] > 195 ? "start" : "end";
              const y = p[1] + (p[1] < 60 ? -12 : p[1] > 250 ? 12 : -4);
              return (
                <text
                  key={d.nom}
                  textAnchor={anchor}
                  fill={night ? "#f6e7c8" : "#2d1a0d"}
                  fontSize="13"
                  fontWeight="700"
                >
                  <tspan x={p[0]} y={y}>
                    {d.nom}
                  </tspan>
                  <tspan x={p[0]} y={y + 15} fill={night ? "#d4b483" : "#65472d"} fontSize="11.5">
                    Lv. {d.niveau}
                  </tspan>
                </text>
              );
            })}
          </svg>

          <p className="text-center text-xs opacity-75">
            Every 150 XP in a domain raises that axis by 1 full level.
          </p>
        </PixelFrame>
      </div>

      {/* Bottom: 8-Tier Multi-Month Hero Evolution Gallery */}
      <PixelFrame night={night}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#b88a4a]/60 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-500" />
            <h2 className="font-pixel text-[13px]">Keitasu 8-Tier Hero Evolution</h2>
          </div>
          <span className="font-retro text-xs opacity-80">
            8 Hero Classes · {ARMORY_GEAR.length} Sub-Tier Gear Unlocks across your multi-month road to Hireable
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {HERO_TIERS.map((tier) => {
            const unlocked = state.niveau >= tier.minLevel;
            const isActive = activeTier.tier === tier.tier;
            const xpNeeded = Math.max(0, xpForLevel(tier.minLevel) - state.total);
            return (
              <div
                key={tier.tier}
                className={`relative flex flex-col items-center rounded p-4 text-center ${
                  night ? "stardew-inset-dark" : "stardew-inset"
                } ${isActive ? "ring-2 ring-amber-400" : ""}`}
              >
                <div className="flex w-full items-center justify-between text-[10px] font-retro font-bold">
                  <span>TIER {tier.tier}</span>
                  {isActive ? (
                    <span className="rounded bg-emerald-700 px-2 py-0.5 text-emerald-50">EQUIPPED</span>
                  ) : unlocked ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600">
                      <Award className="h-3 w-3" /> UNLOCKED
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 opacity-75">
                      <Lock className="h-3 w-3" /> LV.{tier.minLevel}
                    </span>
                  )}
                </div>

                <div className="relative my-3 flex h-36 w-36 items-center justify-center">
                  <img
                    src={tier.sprite}
                    alt={tier.title}
                    className={`pixelated h-36 w-36 object-contain transition-all ${
                      unlocked
                        ? "drop-shadow-[0_5px_0_rgba(0,0,0,0.35)]"
                        : "brightness-0 opacity-60 contrast-150"
                    }`}
                  />
                  {!unlocked && (
                    <span className="absolute rounded border border-amber-400/70 bg-[#2d1a0d]/90 px-2 py-0.5 font-retro text-[10px] font-bold text-amber-300">
                      {xpNeeded.toLocaleString()} XP AWAY
                    </span>
                  )}
                </div>

                <div className="font-pixel text-[11px]">{tier.title}</div>
                <p className="mt-1.5 text-xs opacity-75">{tier.subtitle}</p>

                {/* Collectible Micro-Unlock Gear Pieces inside this Tier */}
                {(() => {
                  const tierGear = ARMORY_GEAR.filter((g) => g.tier === tier.tier);
                  const tierOwned = tierGear.filter((g) => state.total >= g.xpRequired).length;
                  return (
                    <div className="mt-3 w-full border-t border-[#b88a4a]/40 pt-2.5 text-left">
                      <div className="mb-1.5 flex items-center justify-between font-retro text-[9px] font-bold uppercase opacity-75">
                        <span>Tier {tier.tier} Gear Set</span>
                        <span>
                          {tierOwned}/{tierGear.length}
                        </span>
                      </div>
                      <div className="space-y-1">
                        {tierGear.map((g) => {
                          const hasGear = state.total >= g.xpRequired;
                          return (
                            <div
                              key={g.id}
                              title={`${g.name}: ${g.perk}`}
                              className={`flex items-center justify-between gap-1.5 rounded border px-1.5 py-1 text-[11px] ${
                                hasGear ? rarityStyle(g.rarity) : "border-[#8b5426]/35 bg-black/10 opacity-65"
                              }`}
                            >
                              <span className="flex items-center gap-1.5 min-w-0">
                                <PixelGearIcon artKey={g.artKey} locked={!hasGear} className="h-5 w-5 shrink-0" />
                                <span className="truncate font-bold">{g.name}</span>
                              </span>
                              <span className="shrink-0 font-mono text-[10px]">
                                {hasGear ? "✓" : `${g.xpRequired.toLocaleString()} XP`}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
              </div>
            );
          })}
        </div>
      </PixelFrame>
    </div>
  );
}

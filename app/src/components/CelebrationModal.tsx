import { useEffect } from "react";
import { Sparkles, Trophy, X } from "lucide-react";
import { HERO_TIERS, levelFromTotalXp, type ProgressionState } from "../types";
import { ARMORY_GEAR, PixelGearIcon, rarityStyle, type GearItem } from "../gear";
import { playLevelUp, playTabClick, playUnlockFanfare } from "../sound";

export interface CelebrationPayload {
  xpGained: number;
  oldLevel: number;
  newLevel: number;
  promotedTier: (typeof HERO_TIERS)[number] | null;
  unlockedGear: GearItem[];
}

export function computeCelebration(prevXp: number, state: ProgressionState): CelebrationPayload | null {
  if (state.total <= prevXp) return null;
  const oldLvl = levelFromTotalXp(prevXp).niveau;
  const newLvl = state.niveau;
  const unlockedGear = ARMORY_GEAR.filter((g) => g.xpRequired > prevXp && g.xpRequired <= state.total);
  const oldTier = [...HERO_TIERS].reverse().find((t) => oldLvl >= t.minLevel) ?? HERO_TIERS[0];
  const newTier = [...HERO_TIERS].reverse().find((t) => newLvl >= t.minLevel) ?? HERO_TIERS[0];
  const promotedTier = newTier.tier > oldTier.tier ? newTier : null;

  return {
    xpGained: state.total - prevXp,
    oldLevel: oldLvl,
    newLevel: newLvl,
    promotedTier,
    unlockedGear,
  };
}

interface CelebrationModalProps {
  payload: CelebrationPayload;
  onClose: () => void;
}

const CONFETTI = [
  { left: "12%", color: "#facc15", delay: "0s" },
  { left: "24%", color: "#10b981", delay: "0.18s" },
  { left: "38%", color: "#22d3ee", delay: "0.08s" },
  { left: "52%", color: "#f97316", delay: "0.24s" },
  { left: "66%", color: "#a855f7", delay: "0.12s" },
  { left: "78%", color: "#facc15", delay: "0.28s" },
  { left: "88%", color: "#34d399", delay: "0.05s" },
];

export function CelebrationModal({ payload, onClose }: CelebrationModalProps) {
  useEffect(() => {
    if (payload.promotedTier || payload.newLevel > payload.oldLevel) {
      playLevelUp();
    } else {
      playUnlockFanfare();
    }
  }, [payload]);

  const handleClose = () => {
    playTabClick();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Progress Reward Unlocked"
    >
      <div className="stardew-panel-dark modal-pop relative w-full max-w-md overflow-hidden p-5 text-center">
        {/* Falling Pixel Confetti Sparkles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {CONFETTI.map((c, idx) => (
            <span
              key={idx}
              className="confetti-drop absolute top-0 h-2.5 w-2.5 rounded-sm"
              style={{
                left: c.left,
                backgroundColor: c.color,
                animationDelay: c.delay,
              }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleClose}
          aria-label="Close reward popup"
          className="absolute right-3 top-3 rounded border border-[#8b5426] bg-[#2d1a0d] p-1 text-amber-300 hover:bg-[#3e2412]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative z-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-amber-400 bg-[#2d1a0d] text-amber-300 shadow-lg">
            {payload.promotedTier ? <Trophy className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
          </div>

          <div className="mt-3 font-pixel text-sm text-amber-300">
            {payload.promotedTier
              ? `TIER ${payload.promotedTier.tier} EVOLUTION!`
              : payload.newLevel > payload.oldLevel
                ? `LEVEL ${payload.newLevel} REACHED!`
                : "PROGRESS LOGGED!"}
          </div>

          <div className="mt-1.5 inline-block rounded border border-emerald-500/60 bg-emerald-950/80 px-3 py-1 font-mono text-sm font-bold text-emerald-300">
            +{payload.xpGained} XP EARNED
          </div>

          {payload.promotedTier && (
            <div className="mt-4 flex flex-col items-center rounded border-2 border-amber-400/70 bg-[#24150c] p-3">
              <img
                src={payload.promotedTier.sprite}
                alt={payload.promotedTier.title}
                className="pixelated sprite-breathe-hero h-28 w-28 object-contain drop-shadow-[0_5px_0_rgba(0,0,0,0.5)]"
              />
              <div className="mt-1 font-pixel text-xs text-amber-300">{payload.promotedTier.title}</div>
              <div className="mt-1 text-xs opacity-80">{payload.promotedTier.subtitle}</div>
            </div>
          )}

          {payload.unlockedGear.length > 0 && (
            <div className="mt-4 text-left">
              <div className="mb-1.5 text-center font-retro text-[10px] font-bold uppercase tracking-wider text-amber-300">
                New Armory Gear Unlocked!
              </div>
              <div className="space-y-1.5">
                {payload.unlockedGear.map((g) => (
                  <div
                    key={g.id}
                    className={`flex items-center gap-2.5 rounded border-2 p-2 ${rarityStyle(g.rarity)}`}
                  >
                    <PixelGearIcon artKey={g.artKey} className="h-8 w-8 shrink-0" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-extrabold">{g.name}</div>
                      <div className="truncate text-[11px] opacity-80">{g.perk}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleClose}
            className="stardew-tab mt-5 w-full rounded bg-amber-400 py-2 font-retro text-xs font-bold uppercase text-[#2d1a0d] hover:bg-amber-300"
          >
            Claim & Continue Grind
          </button>
        </div>
      </div>
    </div>
  );
}

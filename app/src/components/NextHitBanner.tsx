import { Brain, CheckCircle2, Crosshair, Sparkles, Swords } from "lucide-react";
import { domainBadgeClass, type NextHitInfo } from "../types";
import { PixelGearIcon, getNextGearUnlock } from "../gear";

interface NextHitBannerProps {
  nextHit: NextHitInfo;
  totalXp: number;
  night: boolean;
}

export function NextHitBanner({ nextHit, totalXp, night }: NextHitBannerProps) {
  const nextGear = getNextGearUnlock(totalXp);
  const remainingAfterHit = nextGear ? nextGear.xpRequired - (totalXp + nextHit.xp) : null;
  const unlocksNow = remainingAfterHit !== null && remainingAfterHit <= 0;

  const icon =
    nextHit.kind === "boss" ? (
      <Swords className="h-5 w-5 text-rose-400" />
    ) : nextHit.kind === "drill" ? (
      <Brain className="h-5 w-5 text-amber-400" />
    ) : nextHit.kind === "quest" ? (
      <Crosshair className="h-5 w-5 text-emerald-400" />
    ) : (
      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
    );

  const label =
    nextHit.kind === "boss"
      ? "BOSS FIGHT READY"
      : nextHit.kind === "drill"
        ? "NEXT PRIORITY · OVERDUE REBUILD DRILL"
        : nextHit.kind === "quest"
          ? "TODAY'S NEXT BOSS HIT"
          : "ALL CLEAR";

  return (
    <section
      className={`${
        night ? "stardew-panel-dark" : "stardew-panel"
      } flex flex-wrap items-center justify-between gap-4 px-5 py-3.5`}
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded border-2 border-[#4a2511] bg-[#2d1a0d] shadow">
          {icon}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-retro text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              {label}
            </span>
            <span
              className={`rounded border px-2 py-0.5 font-retro text-[10px] font-bold uppercase ${domainBadgeClass(
                nextHit.domaine,
              )}`}
            >
              {nextHit.domaine}
            </span>
          </div>
          <div className="mt-0.5 text-base font-extrabold leading-snug">{nextHit.title}</div>
          <div className="text-xs opacity-80">{nextHit.subtitle}</div>
        </div>
      </div>

      <div className="flex flex-wrap shrink-0 items-center gap-2">
        {nextGear && (
          <span
            className={`inline-flex items-center gap-1.5 rounded border-2 px-2.5 py-1 font-retro text-[11px] font-bold shadow ${
              unlocksNow
                ? "border-emerald-900 bg-emerald-700 text-emerald-50"
                : "border-[#4a2511] bg-[#3a2417] text-amber-200"
            }`}
          >
            <PixelGearIcon artKey={nextGear.artKey} locked={!unlocksNow} className="h-4 w-4 shrink-0" />
            {unlocksNow ? (
              <>
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                UNLOCKS {nextGear.name.toUpperCase()}!
              </>
            ) : (
              <span>
                {remainingAfterHit} XP left → {nextGear.name}
              </span>
            )}
          </span>
        )}
        {nextHit.bossDamage > 0 && (
          <span className="rounded border-2 border-red-950 bg-red-800 px-3 py-1.5 font-retro text-xs font-bold text-amber-100 shadow">
            -{nextHit.bossDamage} BOSS HP
          </span>
        )}
        <span className="rounded border-2 border-[#4a2511] bg-[#2d1a0d] px-3 py-1.5 font-retro text-xs font-bold text-amber-300 shadow">
          +{nextHit.xp} XP
        </span>
      </div>
    </section>
  );
}

import { Brain, CheckCircle2, Crosshair, Swords } from "lucide-react";
import { domainBadgeClass, type NextHitInfo } from "../types";

interface NextHitBannerProps {
  nextHit: NextHitInfo;
  night: boolean;
}

export function NextHitBanner({ nextHit, night }: NextHitBannerProps) {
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

      <div className="flex shrink-0 items-center gap-2">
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

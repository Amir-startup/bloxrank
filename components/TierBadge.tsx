"use client";

import { getTierForBr } from "@/lib/constants";

interface TierBadgeProps {
  br: number;
  showName?: boolean;
  size?: "sm" | "md" | "lg";
}

export function TierBadge({ br, showName = false, size = "md" }: TierBadgeProps) {
  const tier = getTierForBr(br);

  const dims =
    size === "sm"
      ? "w-6 h-6 text-[11px]"
      : size === "lg"
      ? "w-10 h-10 text-sm"
      : "w-7 h-7 text-xs";

  return (
    <div className="inline-flex items-center gap-2">
      <div
        className={`${dims} relative inline-flex items-center justify-center font-mono font-black tracking-tighter`}
        title={`${tier.name} (${br} ELO)`}
      >
        <svg viewBox="0 0 32 32" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <polygon
            points="16,2 29,9 29,23 16,30 3,23 3,9"
            fill={tier.color}
            fillOpacity="0.14"
            stroke={tier.color}
            strokeWidth="2"
          />
        </svg>
        <span className="relative z-10" style={{ color: tier.color }}>
          {tier.level}
        </span>
      </div>
      {showName && (
        <span className={`text-xs font-semibold ${tier.textClass}`}>{tier.name}</span>
      )}
    </div>
  );
}

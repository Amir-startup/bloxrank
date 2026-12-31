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
      ? "w-7 h-7 text-[11px]"
      : size === "lg"
      ? "w-12 h-12 text-base"
      : "w-8 h-8 text-xs";

  const stars = tier.level >= 9 ? 3 : tier.level >= 5 ? 2 : 1;

  return (
    <div className="inline-flex items-center gap-2">
      <div
        className={`${dims} relative inline-flex items-center justify-center font-mono font-black tracking-tighter shrink-0`}
        title={`${tier.name} (${br} ELO)`}
      >
        <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full drop-shadow" aria-hidden="true">
          <defs>
            <linearGradient id={`tier-metal-${tier.level}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="50%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#06090F" />
            </linearGradient>
            <linearGradient id={`tier-edge-${tier.level}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={tier.color} stopOpacity="1" />
              <stop offset="100%" stopColor={tier.color} stopOpacity="0.35" />
            </linearGradient>
          </defs>
          {/* Outer metallic shield */}
          <polygon
            points="20,2 36,10 34,26 20,38 6,26 4,10"
            fill={`url(#tier-metal-${tier.level})`}
            stroke={`url(#tier-edge-${tier.level})`}
            strokeWidth="2"
          />
          {/* Inner crystalline bevel */}
          <polygon
            points="20,6 32,12.5 30.5,24.5 20,33.5 9.5,24.5 8,12.5"
            fill={tier.color}
            fillOpacity="0.14"
            stroke={tier.color}
            strokeOpacity="0.45"
            strokeWidth="0.9"
          />
          {/* Top facet highlight */}
          <polygon
            points="20,6 32,12.5 20,16 8,12.5"
            fill="#FFFFFF"
            fillOpacity="0.08"
          />
          {/* Rank stars along bottom */}
          {stars >= 1 && <circle cx="20" cy="30.5" r="1.3" fill={tier.color} />}
          {stars >= 2 && (
            <>
              <circle cx="15" cy="29" r="1.1" fill={tier.color} />
              <circle cx="25" cy="29" r="1.1" fill={tier.color} />
            </>
          )}
          {stars >= 3 && (
            <polygon points="20,3.8 21.3,6 18.7,6" fill="#FFCA62" />
          )}
        </svg>
        <span className="relative z-10 leading-none" style={{ color: tier.color }}>
          {tier.level}
        </span>
      </div>
      {showName && (
        <span className={`text-xs font-semibold ${tier.textClass}`}>{tier.name}</span>
      )}
    </div>
  );
}

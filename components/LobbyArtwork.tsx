"use client";

import { QueueMode } from "@/lib/types";

export function ModeArtwork({ mode }: { mode: QueueMode }) {
  if (mode === "5v5_ranked") {
    return (
      <svg viewBox="0 0 320 120" className="h-full w-full object-cover" aria-hidden="true">
        <defs>
          <linearGradient id="m-ranked" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#26103B" />
            <stop offset="100%" stopColor="#1A0B1C" />
          </linearGradient>
        </defs>
        <rect width="320" height="120" fill="url(#m-ranked)" />
        <g opacity="0.28" stroke="#F43F5E" strokeWidth="1.2" fill="none">
          <path d="M180 15L235 42V85L180 112L125 85V42L180 15Z" />
          <path d="M245 25L295 50V95L245 115" />
          <circle cx="180" cy="64" r="22" stroke="#A855F7" />
        </g>
        <path d="M0 95L120 75L210 92L320 55V120H0Z" fill="#A855F7" fillOpacity="0.1" />
      </svg>
    );
  }

  if (mode === "2v2_wingman") {
    return (
      <svg viewBox="0 0 320 120" className="h-full w-full object-cover" aria-hidden="true">
        <defs>
          <linearGradient id="m-wingman" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2E1029" />
            <stop offset="100%" stopColor="#120B1C" />
          </linearGradient>
        </defs>
        <rect width="320" height="120" fill="url(#m-wingman)" />
        <g opacity="0.28" stroke="#A855F7" strokeWidth="1.5" fill="none">
          <rect x="195" y="22" width="42" height="72" rx="4" />
          <rect x="245" y="34" width="42" height="60" rx="4" stroke="#F43F5E" />
          <path d="M160 60H295" strokeDasharray="4 4" />
        </g>
        <path d="M0 100L160 68L320 88V120H0Z" fill="#F43F5E" fillOpacity="0.1" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 120" className="h-full w-full object-cover" aria-hidden="true">
      <defs>
        <linearGradient id="m-casual" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1E1336" />
          <stop offset="100%" stopColor="#110A1A" />
        </linearGradient>
      </defs>
      <rect width="320" height="120" fill="url(#m-casual)" />
      <g opacity="0.26" stroke="#C084FC" strokeWidth="1.4" fill="none">
        <circle cx="235" cy="60" r="34" />
        <circle cx="235" cy="60" r="16" stroke="#FB7185" />
        <path d="M235 18V102M193 60H277" />
      </g>
      <path d="M0 102L140 82L245 96L320 72V120H0Z" fill="#A855F7" fillOpacity="0.09" />
    </svg>
  );
}

export function MapArtwork({ mapId }: { mapId: string }) {
  const palettes: Record<string, { bg1: string; bg2: string; accent: string }> = {
    oasis: { bg1: "#2D1826", bg2: "#110D1B", accent: "#FFCA62" },
    helena: { bg1: "#231238", bg2: "#110D1B", accent: "#C084FC" },
    reactor: { bg1: "#1B1230", bg2: "#0E0A18", accent: "#A855F7" },
    japan: { bg1: "#331122", bg2: "#110B18", accent: "#F43F5E" },
    launch_site: { bg1: "#291233", bg2: "#100B1B", accent: "#FB7185" },
  };
  const p = palettes[mapId] || palettes.helena;

  return (
    <svg viewBox="0 0 280 120" className="h-full w-full object-cover" aria-hidden="true">
      <defs>
        <linearGradient id={`map-bg-${mapId}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={p.bg1} />
          <stop offset="100%" stopColor={p.bg2} />
        </linearGradient>
      </defs>
      <rect width="280" height="120" fill={`url(#map-bg-${mapId})`} />
      {mapId === "oasis" && (
        <g fill={p.accent} fillOpacity="0.16">
          <rect x="145" y="42" width="48" height="78" />
          <rect x="200" y="28" width="56" height="92" />
          <path d="M168 42C168 30 185 30 185 42Z" />
        </g>
      )}
      {mapId === "helena" && (
        <g fill={p.accent} fillOpacity="0.16">
          <rect x="140" y="46" width="58" height="74" />
          <rect x="205" y="34" width="52" height="86" />
          <rect x="160" y="26" width="22" height="20" />
        </g>
      )}
      {mapId === "reactor" && (
        <g fill={p.accent} fillOpacity="0.16">
          <path d="M150 120L165 30H205L220 120Z" />
          <rect x="228" y="44" width="38" height="76" />
        </g>
      )}
      {mapId === "japan" && (
        <g fill={p.accent} fillOpacity="0.16">
          <path d="M148 48L195 30L242 48H148Z" />
          <rect x="162" y="48" width="66" height="72" />
          <path d="M138 66L195 52L252 66H138Z" />
        </g>
      )}
      {mapId === "launch_site" && (
        <g fill={p.accent} fillOpacity="0.16">
          <rect x="190" y="18" width="22" height="102" />
          <path d="M170 40H232M170 66H232" stroke={p.accent} strokeOpacity="0.3" strokeWidth="2" />
          <rect x="135" y="64" width="44" height="56" />
        </g>
      )}
      <line x1="0" y1="119" x2="280" y2="119" stroke={p.accent} strokeOpacity="0.5" strokeWidth="2" />
    </svg>
  );
}

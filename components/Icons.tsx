import React from "react";

interface IconProps {
  className?: string;
}

export function BloxRankLogo({ className = "w-8 h-8" }: IconProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="bloxrank-shield-stroke" x1="4" y1="2" x2="32" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#F43F5E" />
        </linearGradient>
      </defs>
      <path
        d="M18 2L32 9V21C32 28.18 26.05 33.42 18 35C9.95 33.42 4 28.18 4 21V9L18 2Z"
        fill="#110D1B"
        stroke="url(#bloxrank-shield-stroke)"
        strokeWidth="2"
      />
      <path
        d="M18 8L26 12.5V20.5C26 24.8 22.6 28.1 18 29.5C13.4 28.1 10 24.8 10 20.5V12.5L18 8Z"
        fill="url(#bloxrank-shield-stroke)"
        fillOpacity="0.18"
      />
      <path
        d="M14 14H19.5C21.16 14 22.5 15.12 22.5 16.5C22.5 17.46 21.86 18.29 20.92 18.7C22.06 19.07 22.85 20.02 22.85 21.15C22.85 22.72 21.42 24 19.65 24H14V14ZM16.4 17.85H18.9C19.65 17.85 20.15 17.42 20.15 16.82C20.15 16.22 19.65 15.8 18.9 15.8H16.4V17.85ZM16.4 22.15H19.2C20.02 22.15 20.55 21.68 20.55 20.98C20.55 20.28 20.02 19.8 19.2 19.8H16.4V22.15Z"
        fill="#F5F3FF"
      />
    </svg>
  );
}

export function CrosshairIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4" strokeLinecap="round" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TrophyIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18" strokeLinecap="round" />
      <path d="M6 4h12v6a6 6 0 0 1-12 0V4Z" />
      <path d="M12 16v4M8 20h8" strokeLinecap="round" />
    </svg>
  );
}

export function UserIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20a7 7 0 0 1 14 0" strokeLinecap="round" />
    </svg>
  );
}

export function ShieldCheckIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M12 3l8 3.5V12c0 5-3.5 8.5-8 9.5C7.5 20.5 4 17 4 12V6.5L12 3Z" />
      <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ServerIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <rect x="3" y="4" width="18" height="6" rx="1.5" />
      <rect x="3" y="14" width="18" height="6" rx="1.5" />
      <circle cx="7" cy="7" r="1" fill="currentColor" stroke="none" />
      <circle cx="7" cy="17" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CheckIcon({ className = "w-3.5 h-3.5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={className}>
      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CloseIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    </svg>
  );
}

export function CopyIcon({ className = "w-3.5 h-3.5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

export function FlameIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path
        d="M12 3c.5 3.5-2 5.5-2 8 0 1.5 1 2.5 2.5 2.5 1.7 0 2.5-1.5 2.5-3 2.5 2 3.5 4.5 3.5 6.5a6.5 6.5 0 1 1-13 0c0-4 2.5-7.5 6.5-14Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowLeftIcon({ className = "w-3.5 h-3.5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { PublicUser } from "@/lib/types";
import { CrosshairIcon, ServerIcon, UserIcon } from "./Icons";
import { TierBadge } from "./TierBadge";

interface LobbyCardProps {
  variant: "user" | "ally" | "empty";
  user?: PublicUser | null;
  isLeader?: boolean;
  isCenter?: boolean;
  disabled?: boolean;
  onAction?: () => void;
  index: number;
}

export function LobbyCard({
  variant,
  user,
  isLeader = false,
  isCenter = false,
  disabled = false,
  onAction,
  index,
}: LobbyCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 5.5,
      ry: (px - 0.5) * 5.5,
    });
    setSpot({ x: px * 100, y: py * 100, active: true });
  }

  function handleMouseLeave() {
    setTilt({ rx: 0, ry: 0 });
    setSpot((prev) => ({ ...prev, active: false }));
  }

  const cardHeight = isCenter ? "h-64 sm:h-72" : "h-56 sm:h-64";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        layout: { type: "spring", stiffness: 180, damping: 24, mass: 0.85 },
        duration: 0.45,
        delay: 0.06 * index,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`relative ${isCenter ? "z-10" : ""}`}
      style={{ perspective: "900px" }}
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={!disabled ? onAction : undefined}
        role={onAction ? "button" : undefined}
        tabIndex={onAction && !disabled ? 0 : undefined}
        onKeyDown={(e) => {
          if (onAction && !disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onAction();
          }
        }}
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          transition: spot.active
            ? "transform 100ms ease-out, border-color 220ms ease"
            : "transform 350ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease",
        }}
        className={`group relative flex ${cardHeight} w-full flex-col items-center justify-between overflow-hidden rounded-2xl border p-4 select-none ${
          onAction && !disabled ? "cursor-pointer" : ""
        } ${
          variant === "user" && user
            ? "border-[#A855F7]/50 bg-[#110D1B]/90 shadow-[0_18px_45px_-18px_rgba(168,85,247,0.4)]"
            : variant === "ally"
            ? "border-[#F43F5E]/40 bg-[#191229]/88 shadow-[0_16px_38px_-20px_rgba(244,63,94,0.35)] hover:border-rose-400/70"
            : "border-white/10 bg-[#110D1B]/72 hover:border-[#A855F7]/50 hover:bg-[#191229]/85"
        }`}
      >
        {/* Radial cursor spotlight */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(220px circle at ${spot.x}% ${spot.y}%, rgba(244, 63, 94, 0.16), rgba(168, 85, 247, 0.08) 45%, transparent 70%)`,
          }}
        />

        {/* Top inner glass highlight */}
        <div className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />

        {/* Tactical corner brackets */}
        <span className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-t border-l border-[#A855F7]/55" />
        <span className="pointer-events-none absolute top-2.5 right-2.5 h-2.5 w-2.5 border-t border-r border-[#F43F5E]/55" />
        <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-2.5 w-2.5 border-b border-l border-white/15" />
        <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-b border-r border-white/15" />

        {variant === "user" && !user ? (
          <div className="relative z-10 flex h-full flex-col items-center justify-center gap-3 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#A855F7]/45 bg-gradient-to-br from-[#A855F7]/15 to-[#F43F5E]/15 text-[#FB7185] transition-transform duration-200 group-hover:scale-105">
              <CrosshairIcon className="h-7 w-7" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#F5F3FF]">Аккаунт не привязан</div>
              <div className="mt-1 text-xs font-semibold text-[#C084FC]">
                Войти через Roblox
              </div>
            </div>
          </div>
        ) : (variant === "user" || variant === "ally") && user ? (
          <>
            <div className="relative z-10 flex w-full items-center justify-between text-[10px] font-bold uppercase tracking-wider">
              <span className="inline-flex items-center gap-1.5 text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Готов
              </span>

              <div className="flex items-center gap-1.5">
                {user.hasPrivateServer && (
                  <span
                    title="Владелец приватки"
                    className="inline-flex items-center gap-1 rounded border border-[#A855F7]/40 bg-[#A855F7]/15 px-1.5 py-0.5 text-[9px] text-[#D8B4FE]"
                  >
                    <ServerIcon className="h-2.5 w-2.5" />
                    HOST
                  </span>
                )}
                {isLeader && (
                  <span
                    title="Лидер группы"
                    className="rounded border border-[#FFCA62]/45 bg-[#FFCA62]/15 px-1.5 py-0.5 text-[9px] text-[#FFCA62]"
                  >
                    LDR
                  </span>
                )}
              </div>
            </div>

            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex flex-col items-center"
            >
              <div className="relative">
                <div
                  className="absolute -inset-2 rounded-full opacity-40 blur-md"
                  style={{
                    background: isCenter
                      ? "radial-gradient(circle, #A855F7, #F43F5E 65%, transparent 75%)"
                      : "radial-gradient(circle, #F43F5E, transparent 70%)",
                  }}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={user.avatarUrl}
                  alt={user.robloxUsername}
                  className={`relative rounded-2xl border-2 bg-[#08060D] object-cover transition-transform duration-200 group-hover:scale-[1.03] ${
                    isCenter
                      ? "h-20 w-20 sm:h-24 sm:w-24 border-[#C084FC]/70"
                      : "h-16 w-16 sm:h-20 sm:w-20 border-white/25"
                  }`}
                />
              </div>
            </motion.div>

            <div className="relative z-10 w-full text-center space-y-1.5">
              <div className="truncate text-sm font-black tracking-tight text-[#F5F3FF]">
                {user.robloxUsername}
              </div>
              <div className="flex items-center justify-center gap-2">
                <TierBadge br={user.brRating} size="sm" />
                <span className="font-mono text-xs font-bold tabular-nums text-[#FB7185]">
                  {user.brRating} ELO
                </span>
              </div>
              {variant === "ally" ? (
                <div className="text-[10px] font-medium text-rose-300/80 opacity-0 transition-opacity group-hover:opacity-100">
                  Нажмите, чтобы убрать
                </div>
              ) : (
                <div className="text-[10px] font-medium text-[#9B8FB5]">{user.region}</div>
              )}
            </div>
          </>
        ) : (
          <div className="relative z-10 flex h-full w-full flex-col items-center justify-between py-2">
            <div className="flex w-full items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#9B8FB5]/60">
              <span>Слот #{index + 1}</span>
              <span>Свободен</span>
            </div>

            <div className="relative flex flex-col items-center gap-3">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] text-[#9B8FB5]/45 transition-all duration-200 group-hover:border-[#F43F5E]/55 group-hover:bg-[#A855F7]/12 group-hover:text-[#FB7185]">
                <UserIcon className="h-7 w-7 opacity-45 transition-opacity group-hover:opacity-20" />
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  className="absolute h-5 w-5 text-[#F5F3FF] transition-transform duration-200 group-hover:scale-110 group-hover:text-[#FB7185]"
                >
                  <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                </svg>
              </div>
              <span className="text-xs font-semibold text-[#9B8FB5] transition-colors group-hover:text-[#F5F3FF]">
                Пригласить друга
              </span>
            </div>

            <div className="text-[10px] text-[#9B8FB5]/55">Клик для поиска</div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

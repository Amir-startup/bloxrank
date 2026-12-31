"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BLOXSTRIKE_MAPS,
  getTierForBr,
  QUEUE_MODES,
  REGIONS,
  TIERS,
} from "@/lib/constants";
import { MatchRoom, PublicUser, QueueMode, RegionCode } from "@/lib/types";
import { FindMatchButton } from "./FindMatchButton";
import { CloseIcon, CopyIcon, CrosshairIcon, ServerIcon, ShieldCheckIcon, TrophyIcon } from "./Icons";
import { MapArtwork, ModeArtwork } from "./LobbyArtwork";
import { LobbyCard } from "./LobbyCard";
import { TierBadge } from "./TierBadge";

interface MatchmakingHubProps {
  user: PublicUser | null;
  onRequireAuth: () => void;
  onMatchCreated: (match: MatchRoom) => void;
  onSearchingChange?: (searching: boolean) => void;
}

export function MatchmakingHub({
  user,
  onRequireAuth,
  onMatchCreated,
  onSearchingChange,
}: MatchmakingHubProps) {
  const [selectedMode, setSelectedMode] = useState<QueueMode>("5v5_ranked");
  const [selectedRegion, setSelectedRegion] = useState<RegionCode>(user?.region || "EU-East");
  const [bottomTab, setBottomTab] = useState<"mode" | "maps">("mode");
  const [searching, setSearching] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [playersInQueue, setPlayersInQueue] = useState(0);
  const [totalRegistered, setTotalRegistered] = useState(0);
  const [pendingMatch, setPendingMatch] = useState<MatchRoom | null>(null);
  const [acceptCountdown, setAcceptCountdown] = useState(15);
  const [partyMembers, setPartyMembers] = useState<Record<number, PublicUser>>({});
  const [inviteModalSlot, setInviteModalSlot] = useState<number | null>(null);
  const [regionSheetOpen, setRegionSheetOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<PublicUser[]>([]);
  const [searchingPlayers, setSearchingPlayers] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [error, setError] = useState("");

  const activeMode = QUEUE_MODES.find((m) => m.id === selectedMode) || QUEUE_MODES[0];
  const activeRegion = REGIONS.find((r) => r.code === selectedRegion) || REGIONS[0];
  const totalSlots = activeMode.teamSize * 2;

  const userBr = user?.brRating ?? 1000;
  const userTier = getTierForBr(userBr);
  const nextTier = TIERS.find((t) => t.level === userTier.level + 1);
  const tierProgress = nextTier
    ? Math.min(
        100,
        Math.max(4, Math.round(((userBr - userTier.minBr) / (nextTier.minBr - userTier.minBr)) * 100))
      )
    : 100;

  const winsCount = user?.wins ?? 0;
  const ladderProgress = Math.min(10, winsCount);

  useEffect(() => {
    onSearchingChange?.(searching);
  }, [searching, onSearchingChange]);

  const pollQueueStatus = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/matchmaking/queue?mode=${selectedMode}&region=${selectedRegion}`
      );
      if (!res.ok) return;
      const data = await res.json();
      setPlayersInQueue(data.playersInQueue ?? 0);
      setTotalRegistered(data.totalRegistered ?? 0);
      if (data.inQueue !== undefined && !pendingMatch) {
        setSearching(Boolean(data.inQueue));
      }
      if (data.match) {
        setSearching(false);
        setPendingMatch(data.match);
        setAcceptCountdown(15);
      }
    } catch {
      // Ignore transient poll errors
    }
  }, [selectedMode, selectedRegion, pendingMatch]);

  useEffect(() => {
    const id = setTimeout(() => {
      void pollQueueStatus();
    }, 0);
    return () => clearTimeout(id);
  }, [pollQueueStatus]);

  useEffect(() => {
    if (!searching) return;
    const timer = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    const poller = setInterval(() => {
      pollQueueStatus();
    }, 2000);

    return () => {
      clearInterval(timer);
      clearInterval(poller);
    };
  }, [searching, pollQueueStatus]);

  useEffect(() => {
    if (!pendingMatch) return;
    const interval = setInterval(() => {
      setAcceptCountdown((prev) => {
        if (prev <= 1) {
          setPendingMatch(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [pendingMatch]);

  async function startSearch() {
    if (!user) {
      onRequireAuth();
      return;
    }
    setError("");
    setElapsed(0);
    try {
      const res = await fetch("/api/matchmaking/queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "join", mode: selectedMode, region: selectedRegion }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Не удалось войти в очередь.");
        return;
      }
      setPlayersInQueue(data.playersInQueue ?? 0);
      if (data.match) {
        setSearching(false);
        setPendingMatch(data.match);
        setAcceptCountdown(15);
      } else {
        setSearching(true);
      }
    } catch {
      setError("Ошибка сети при входе в очередь.");
    }
  }

  async function cancelSearch() {
    setSearching(false);
    try {
      await fetch("/api/matchmaking/queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "leave", mode: selectedMode, region: selectedRegion }),
      });
      pollQueueStatus();
    } catch {
      // ignore
    }
  }

  function acceptMatch() {
    if (!pendingMatch) return;
    const match = pendingMatch;
    setPendingMatch(null);
    onMatchCreated(match);
  }

  async function openInviteModal(slotIdx: number) {
    if (!user) {
      onRequireAuth();
      return;
    }
    setInviteModalSlot(slotIdx);
    setSearchQuery("");
    setSearchingPlayers(true);
    try {
      const res = await fetch("/api/players/search");
      const data = await res.json();
      setSearchResults(data.players || []);
    } finally {
      setSearchingPlayers(false);
    }
  }

  async function handlePlayerSearch(q: string) {
    setSearchQuery(q);
    setSearchingPlayers(true);
    try {
      const res = await fetch(`/api/players/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setSearchResults(data.players || []);
    } finally {
      setSearchingPlayers(false);
    }
  }

  function addFriendToSlot(friend: PublicUser) {
    if (inviteModalSlot === null) return;
    setPartyMembers((prev) => ({ ...prev, [inviteModalSlot]: friend }));
    setInviteModalSlot(null);
  }

  function removeFriendFromSlot(slotIdx: number) {
    setPartyMembers((prev) => {
      const copy = { ...prev };
      delete copy[slotIdx];
      return copy;
    });
  }

  function copyInviteLink() {
    const url = `${window.location.origin}/?party=${encodeURIComponent(
      user?.robloxUsername || "bloxrank"
    )}`;
    navigator.clipboard.writeText(url);
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 1800);
  }

  const centerSlotIndex = activeMode.teamSize === 5 ? 2 : 0;
  const partySlots = Array.from({ length: activeMode.teamSize }).map((_, idx) => ({
    isUser: idx === centerSlotIndex,
    idx,
  }));

  // Circular countdown math for match found modal
  const countdownRadius = 38;
  const countdownCircumference = 2 * Math.PI * countdownRadius;
  const countdownOffset =
    countdownCircumference - (acceptCountdown / 15) * countdownCircumference;

  return (
    <div className="space-y-8 pb-6">
      {/* PRIMARY HERO: Game Lobby First */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-6"
      >
        {/* Lobby Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A855F7]/35 bg-[#A855F7]/12 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#D8B4FE]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F43F5E]" />
              BloxStrike • Сезон 1
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#F5F3FF]">
              {activeMode.title}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={searching}
              onClick={() => setRegionSheetOpen(true)}
              className="inline-flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#110D1B]/90 px-3.5 py-2 text-xs font-semibold text-[#F5F3FF] transition hover:border-[#A855F7]/50 disabled:opacity-50"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>{activeRegion.code}</span>
              <span className="font-mono text-[#9B8FB5]">{activeRegion.ping}</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 rounded-xl border border-white/10 bg-[#110D1B]/90 px-3.5 py-2 text-xs text-[#9B8FB5]">
              <span>В поиске:</span>
              <span className="font-mono font-bold text-[#FB7185] tabular-nums">
                {playersInQueue}/{totalSlots}
              </span>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        {/* 5v5 / 2v2 Vertical Squad Cards */}
        <div
          className={
            activeMode.teamSize === 5
              ? "flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory sm:grid sm:grid-cols-5 sm:overflow-visible sm:pb-0 sm:items-center"
              : "mx-auto grid max-w-xl grid-cols-2 gap-4 items-center"
          }
        >
          {partySlots.map((slot, idx) => {
            if (slot.isUser) {
              return (
                <div
                  key="user-slot"
                  className={
                    activeMode.teamSize === 5
                      ? "min-w-[168px] shrink-0 snap-center sm:min-w-0"
                      : ""
                  }
                >
                  <LobbyCard
                    variant="user"
                    user={user}
                    isLeader
                    isCenter={activeMode.teamSize === 5}
                    onAction={!user ? onRequireAuth : undefined}
                    index={idx}
                  />
                </div>
              );
            }

            const invitedFriend = partyMembers[slot.idx];
            if (invitedFriend) {
              return (
                <div
                  key={`ally-${slot.idx}`}
                  className={
                    activeMode.teamSize === 5
                      ? "min-w-[156px] shrink-0 snap-center sm:min-w-0"
                      : ""
                  }
                >
                  <LobbyCard
                    variant="ally"
                    user={invitedFriend}
                    disabled={searching}
                    onAction={() => removeFriendFromSlot(slot.idx)}
                    index={idx}
                  />
                </div>
              );
            }

            return (
              <div
                key={`empty-${slot.idx}`}
                className={
                  activeMode.teamSize === 5
                    ? "min-w-[156px] shrink-0 snap-center sm:min-w-0"
                    : ""
                }
              >
                <LobbyCard
                  variant="empty"
                  disabled={searching}
                  onAction={() => openInviteModal(slot.idx)}
                  index={idx}
                />
              </div>
            );
          })}
        </div>

        {/* Center Main Action: Find Match OR Live Radar Search Panel */}
        <div className="flex flex-col items-center justify-center pt-1">
          <AnimatePresence mode="wait">
            {searching ? (
              <motion.div
                key="radar-search"
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 8 }}
                transition={{ type: "spring", stiffness: 200, damping: 24 }}
                className="flex w-full max-w-md flex-col items-center gap-3 rounded-2xl border border-[#A855F7]/45 bg-[#110D1B]/92 px-6 py-4 shadow-[0_18px_45px_-16px_rgba(244,63,94,0.35)]"
              >
                <div className="flex w-full items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-[#F43F5E]/45 bg-[#08060D]">
                      <span className="absolute inset-1 rounded-full border border-[#A855F7]/25" />
                      <span className="absolute inset-3 rounded-full border border-[#F43F5E]/25" />
                      <div className="animate-radar-spin absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,rgba(244,63,94,0.5)_0deg,rgba(168,85,247,0.25)_45deg,transparent_90deg)]" />
                      <span className="relative h-2 w-2 rounded-full bg-[#FB7185]" />
                    </div>
                    <div>
                      <div className="text-xs font-black uppercase tracking-wider text-[#F5F3FF]">
                        Поиск соперников
                      </div>
                      <div className="mt-0.5 text-xs text-[#9B8FB5]">
                        В очереди:{" "}
                        <span className="font-mono font-bold text-[#FB7185]">
                          {playersInQueue}/{totalSlots}
                        </span>{" "}
                        • {selectedRegion}
                      </div>
                    </div>
                  </div>

                  <div className="font-mono text-xl font-black tabular-nums text-[#C084FC]">
                    00:{String(elapsed).padStart(2, "0")}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={cancelSearch}
                  className="w-full rounded-xl border border-rose-500/40 bg-rose-500/10 py-2.5 text-xs font-bold uppercase tracking-wider text-rose-300 transition hover:bg-rose-500/20"
                >
                  Отменить поиск
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="find-btn"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="flex w-full justify-center"
              >
                <FindMatchButton
                  label={user ? "Найти матч" : "Войти и играть"}
                  onClick={startSearch}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.section>

      {/* SECONDARY COMPACT STRIP: Mastery, Seasonal Ladder, Server Status */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        className="grid gap-3.5 lg:grid-cols-3"
      >
        {/* Mastery & Metallic Rank Emblem */}
        <div className="rounded-xl border border-white/10 bg-[#110D1B]/82 p-4 backdrop-blur-md">
          <div className="mb-2.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#9B8FB5]">
            <span>Уровень мастерства</span>
            <span className="text-[#FB7185]">ELO</span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <TierBadge br={userBr} size="lg" />
              <div>
                <div className="font-mono text-xl font-black tabular-nums text-[#F5F3FF]">
                  {userBr}
                </div>
                <div className="text-xs font-medium text-[#9B8FB5]">{userTier.name}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-xs font-bold tabular-nums text-[#F5F3FF]">
                {user ? `${user.wins}W / ${user.losses}L` : "Гость"}
              </div>
              <div className="text-[11px] text-[#9B8FB5]">
                {nextTier ? `${nextTier.minBr - userBr} до ${nextTier.level} ур.` : "Макс. ур."}
              </div>
            </div>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${tierProgress}%` }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-[#A855F7] to-[#F43F5E]"
            />
          </div>
        </div>

        {/* Seasonal Ladder */}
        <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#110D1B]/82 p-4 backdrop-blur-md">
          <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#9B8FB5]">
            <span>Сезонный ладдер</span>
            <span className="text-emerald-400 font-mono">{ladderProgress}/10 побед</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#A855F7]/35 bg-[#A855F7]/15 text-[#C084FC]">
              <TrophyIcon className="h-5 w-5" />
            </div>
            <p className="text-xs leading-relaxed text-[#9B8FB5]">
              Выиграйте <strong className="text-[#F5F3FF]">10 матчей</strong> BloxStrike для
              квалификации в таблице сезона.
            </p>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(ladderProgress / 10) * 100}%` }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-[#A855F7] to-[#F43F5E]"
            />
          </div>
        </div>

        {/* Host & Registered Players */}
        <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#110D1B]/82 p-4 backdrop-blur-md">
          <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#9B8FB5]">
            <span>Инфраструктура</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Игроков: {totalRegistered}
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-white/5 bg-[#08060D]/80 px-3 py-2">
              <span className="inline-flex items-center gap-2 text-[#9B8FB5]">
                <ServerIcon className="h-3.5 w-3.5 text-[#C084FC]" />
                Приватный сервер
              </span>
              <span className={user?.hasPrivateServer ? "font-semibold text-[#FB7185]" : "text-[#9B8FB5]"}>
                {user ? (user.hasPrivateServer ? "Активен (Хост)" : "Нет") : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-white/5 bg-[#08060D]/80 px-3 py-2">
              <span className="inline-flex items-center gap-2 text-[#9B8FB5]">
                <ShieldCheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                Защита матчей
              </span>
              <span className="font-semibold text-emerald-400">BloxGuard Active</span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* MODES & MAPS SHOWCASE WITH SHARED LAYOUT SWITCHER */}
      <section className="space-y-4">
        <div className="inline-flex rounded-xl border border-white/10 bg-[#110D1B]/90 p-1">
          <button
            type="button"
            onClick={() => setBottomTab("mode")}
            className={`relative rounded-lg px-5 py-2 text-xs font-black uppercase tracking-wider transition-colors ${
              bottomTab === "mode" ? "text-white" : "text-[#9B8FB5] hover:text-[#F5F3FF]"
            }`}
          >
            {bottomTab === "mode" && (
              <motion.span
                layoutId="lobby-bottom-tab"
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
                className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#9333EA] to-[#F43F5E]"
              />
            )}
            <span className="relative z-10">Тип матча</span>
          </button>
          <button
            type="button"
            onClick={() => setBottomTab("maps")}
            className={`relative rounded-lg px-5 py-2 text-xs font-black uppercase tracking-wider transition-colors ${
              bottomTab === "maps" ? "text-white" : "text-[#9B8FB5] hover:text-[#F5F3FF]"
            }`}
          >
            {bottomTab === "maps" && (
              <motion.span
                layoutId="lobby-bottom-tab"
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
                className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#9333EA] to-[#F43F5E]"
              />
            )}
            <span className="relative z-10">Карты ({BLOXSTRIKE_MAPS.length})</span>
          </button>
        </div>

        <AnimatePresence mode="wait">
          {bottomTab === "mode" ? (
            <motion.div
              key="mode-banners"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-4 lg:grid-cols-3"
            >
              {QUEUE_MODES.map((mode) => {
                const active = selectedMode === mode.id;
                return (
                  <motion.button
                    key={mode.id}
                    type="button"
                    disabled={searching}
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => setSelectedMode(mode.id)}
                    className={`group relative overflow-hidden rounded-2xl border text-left transition-colors ${
                      active
                        ? "border-[#F43F5E]/70 bg-[#191229] shadow-[0_12px_32px_-14px_rgba(244,63,94,0.45)]"
                        : "border-white/10 bg-[#110D1B]/85 hover:border-white/25"
                    } disabled:opacity-60`}
                  >
                    <div className="relative h-28 w-full overflow-hidden">
                      <div className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-105">
                        <ModeArtwork mode={mode.id} />
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-[#110D1B] via-transparent to-transparent" />
                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                            mode.ranked
                              ? "bg-[#A855F7]/25 text-[#D8B4FE] border border-[#A855F7]/45"
                              : "bg-white/10 text-[#F5F3FF] border border-white/15"
                          }`}
                        >
                          {mode.ranked ? "ELO Ranked" : "Unranked"}
                        </span>
                      </div>
                      {active && (
                        <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#A855F7] to-[#F43F5E] px-2.5 py-0.5 text-[10px] font-black uppercase text-white">
                          Выбран
                        </div>
                      )}
                    </div>

                    <div className="p-4 pt-2">
                      <div className="flex items-center justify-between">
                        <span className="text-base font-black text-[#F5F3FF]">{mode.title}</span>
                        <span className="font-mono text-xs font-bold text-[#FB7185]">
                          {mode.teamSize}v{mode.teamSize}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#9B8FB5]">
                        {mode.subtitle}
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] text-[#9B8FB5] opacity-80 transition-opacity group-hover:opacity-100">
                        <span>Ожидание: {mode.avgWait}</span>
                        <span className="text-[#C084FC] font-semibold">Veto карт</span>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key="maps-grid"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-3.5 sm:grid-cols-3 lg:grid-cols-5"
            >
              {BLOXSTRIKE_MAPS.map((map) => (
                <div
                  key={map.id}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-[#110D1B]/90 transition-all duration-200 hover:-translate-y-1 hover:border-[#F43F5E]/50"
                >
                  <div className="relative h-24 w-full overflow-hidden">
                    <div className="h-full w-full transition-transform duration-300 group-hover:scale-105">
                      <MapArtwork mapId={map.id} />
                    </div>
                    <span className="absolute top-2.5 right-2.5 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[10px] text-[#9B8FB5]">
                      {map.code}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <div className="text-sm font-black text-[#F5F3FF]">{map.name}</div>
                    <div className="mt-0.5 text-xs text-[#9B8FB5]">{map.environment}</div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* REGION SELECTOR MODAL / MOBILE BOTTOM SHEET */}
      <AnimatePresence>
        {regionSheetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setRegionSheetOpen(false)}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl border border-white/10 bg-[#110D1B] p-5 pb-8 sm:pb-5 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-sm font-black uppercase tracking-wider text-[#F5F3FF]">
                  Выбор региона серверов
                </h3>
                <button
                  type="button"
                  onClick={() => setRegionSheetOpen(false)}
                  className="rounded-lg p-1 text-[#9B8FB5] hover:bg-white/5 hover:text-[#F5F3FF]"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-2">
                {REGIONS.map((r) => {
                  const active = selectedRegion === r.code;
                  return (
                    <button
                      key={r.code}
                      type="button"
                      onClick={() => {
                        setSelectedRegion(r.code);
                        setRegionSheetOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                        active
                          ? "border-[#F43F5E]/60 bg-gradient-to-r from-[#A855F7]/15 to-[#F43F5E]/15 text-[#F5F3FF]"
                          : "border-white/10 bg-[#08060D] text-[#9B8FB5] hover:border-white/25 hover:text-[#F5F3FF]"
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-[#F5F3FF]">{r.code}</div>
                        <div className="text-[11px] text-[#9B8FB5]">{r.label}</div>
                      </div>
                      <span className="font-mono text-xs font-bold text-emerald-400">{r.ping}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* INVITE FRIEND MODAL */}
      <AnimatePresence>
        {inviteModalSlot !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
              className="w-full max-w-md rounded-2xl border border-white/10 bg-[#110D1B] p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-sm font-bold text-[#F5F3FF]">Пригласить игрока в пати</h3>
                <button
                  type="button"
                  onClick={() => setInviteModalSlot(null)}
                  className="rounded-lg p-1 text-[#9B8FB5] hover:bg-white/5 hover:text-[#F5F3FF]"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#08060D] p-3">
                <div className="text-xs text-[#9B8FB5]">
                  Отправьте ссылку другу для входа в лобби:
                </div>
                <button
                  type="button"
                  onClick={copyInviteLink}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#A855F7]/45 bg-[#A855F7]/15 px-3 py-1.5 text-xs font-semibold text-[#D8B4FE] hover:bg-[#A855F7]/25"
                >
                  <CopyIcon className="w-3.5 h-3.5" />
                  {copiedInvite ? "Скопировано!" : "Ссылка"}
                </button>
              </div>

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handlePlayerSearch(e.target.value)}
                placeholder="Поиск игрока по нику Roblox..."
                className="w-full rounded-xl border border-white/10 bg-[#08060D] px-3.5 py-2.5 text-xs text-[#F5F3FF] placeholder-[#9B8FB5] focus:border-[#F43F5E] focus:outline-none"
              />

              <div className="max-h-56 overflow-y-auto space-y-2">
                {searchingPlayers ? (
                  <div className="py-6 text-center text-xs text-[#9B8FB5]">Поиск игроков...</div>
                ) : searchResults.length === 0 ? (
                  <div className="py-6 text-center text-xs text-[#9B8FB5]">
                    Других зарегистрированных игроков пока нет. Поделитесь ссылкой выше, чтобы друг
                    зарегистрировался через Roblox.
                  </div>
                ) : (
                  searchResults.map((p) => {
                    const alreadyInParty = Object.values(partyMembers).some((m) => m.id === p.id);
                    return (
                      <div
                        key={p.id}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-[#08060D] p-2.5"
                      >
                        <div className="flex items-center gap-2.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.avatarUrl}
                            alt={p.robloxUsername}
                            className="h-8 w-8 rounded-lg object-cover bg-slate-800"
                          />
                          <div>
                            <div className="text-xs font-bold text-[#F5F3FF]">
                              {p.robloxUsername}
                            </div>
                            <div className="font-mono text-[11px] text-[#FB7185]">
                              {p.brRating} ELO
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={alreadyInParty}
                          onClick={() => addFriendToSlot(p)}
                          className="rounded-lg bg-gradient-to-r from-[#9333EA] to-[#F43F5E] px-3 py-1.5 text-xs font-bold text-white transition hover:brightness-110 disabled:bg-white/10 disabled:from-transparent disabled:to-transparent disabled:text-[#9B8FB5]"
                        >
                          {alreadyInParty ? "В пати" : "Добавить"}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* REAL MATCH FOUND MODAL WITH CIRCULAR SVG TIMER */}
      <AnimatePresence>
        {pendingMatch && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 22 }}
              className="w-full max-w-md rounded-2xl border border-[#F43F5E]/55 bg-[#110D1B] p-6 text-center shadow-[0_24px_64px_-12px_rgba(244,63,94,0.45)]"
            >
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#A855F7]/45 bg-[#A855F7]/15 text-[#FB7185]">
                <CrosshairIcon className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-wider text-[#F5F3FF]">
                Матч найден
              </h3>
              <p className="mt-1 text-xs text-[#9B8FB5]">
                {activeMode.title} • {selectedRegion}
              </p>

              <div className="my-5 flex justify-center">
                <div className="relative flex h-24 w-24 items-center justify-center">
                  <svg className="h-24 w-24 -rotate-90" viewBox="0 0 90 90">
                    <circle
                      cx="45"
                      cy="45"
                      r={countdownRadius}
                      fill="none"
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="5"
                    />
                    <circle
                      cx="45"
                      cy="45"
                      r={countdownRadius}
                      fill="none"
                      stroke="#F43F5E"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={countdownCircumference}
                      strokeDashoffset={countdownOffset}
                      className="transition-all duration-1000 linear"
                    />
                  </svg>
                  <span className="absolute font-mono text-2xl font-black tabular-nums text-[#FB7185]">
                    {acceptCountdown}
                  </span>
                </div>
              </div>

              <div className="mb-5 flex flex-wrap justify-center gap-1.5">
                {[...pendingMatch.teamAlpha, ...pendingMatch.teamBravo].map((p) => (
                  <div
                    key={p.id}
                    title={p.username}
                    className="h-2.5 w-6 rounded-full bg-emerald-400"
                  />
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPendingMatch(null)}
                  className="rounded-xl border border-white/15 bg-white/5 py-3 text-sm font-bold text-[#9B8FB5] transition hover:bg-white/10 hover:text-[#F5F3FF]"
                >
                  Отклонить
                </button>
                <button
                  type="button"
                  onClick={acceptMatch}
                  className="rounded-xl bg-gradient-to-r from-[#9333EA] to-[#F43F5E] py-3 text-sm font-black uppercase text-white shadow-[0_8px_24px_-6px_rgba(244,63,94,0.5)] transition hover:brightness-110"
                >
                  Принять
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BLOXSTRIKE_MAPS,
  getTierForBr,
  QUEUE_MODES,
  REGIONS,
  TIERS,
} from "@/lib/constants";
import { MatchRoom, PublicUser, QueueMode, RegionCode } from "@/lib/types";
import { CloseIcon, CopyIcon, CrosshairIcon, ServerIcon, ShieldCheckIcon, TrophyIcon } from "./Icons";
import { TierBadge } from "./TierBadge";

interface MatchmakingHubProps {
  user: PublicUser | null;
  onRequireAuth: () => void;
  onMatchCreated: (match: MatchRoom) => void;
}

export function MatchmakingHub({
  user,
  onRequireAuth,
  onMatchCreated,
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
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<PublicUser[]>([]);
  const [searchingPlayers, setSearchingPlayers] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [error, setError] = useState("");

  const activeMode = QUEUE_MODES.find((m) => m.id === selectedMode) || QUEUE_MODES[0];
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

  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (tierProgress / 100) * circumference;

  return (
    <div className="space-y-8 animate-smooth-in">
      {/* Top 3-Widget Dashboard Strip */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Widget 1: Skill Level & Elo */}
        <div className="rounded-xl border border-slate-800/90 bg-[#10151F] p-5 transition-colors hover:border-slate-700/80">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Уровень мастерства</span>
            <span className="text-[11px] font-medium text-slate-500">Рейтинг ELO</span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative flex h-14 w-14 items-center justify-center">
                <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
                  <circle
                    cx="28"
                    cy="28"
                    r={radius}
                    fill="none"
                    stroke="#1E293B"
                    strokeWidth="4"
                  />
                  <circle
                    cx="28"
                    cy="28"
                    r={radius}
                    fill="none"
                    stroke={userTier.color}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-500 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span
                    className="font-mono text-base font-black leading-none"
                    style={{ color: userTier.color }}
                  >
                    {userTier.level}
                  </span>
                  <span className="text-[9px] font-semibold uppercase text-slate-500">ур.</span>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-2xl font-black tabular-nums text-white">
                    {userBr}
                  </span>
                  <svg
                    viewBox="0 0 24 14"
                    fill="none"
                    className="h-3.5 w-6 text-cyan-400"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 11L8 5L13 9L22 2"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="text-xs font-medium text-slate-400">{userTier.name}</div>
              </div>
            </div>

            <div className="text-right">
              <div className="font-mono text-sm font-bold tabular-nums text-slate-200">
                {user ? `${user.wins}W / ${user.losses}L` : "Гость"}
              </div>
              <div className="text-[11px] text-slate-500">{selectedRegion}</div>
            </div>
          </div>

          <div className="mt-4">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-cyan-400 transition-all duration-500 ease-out"
                style={{ width: `${tierProgress}%` }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-slate-500">
              <span>{userTier.minBr}</span>
              <span className="font-sans text-slate-400">
                {nextTier
                  ? `${nextTier.minBr - userBr} до ${nextTier.level} уровня`
                  : "Макс. уровень"}
              </span>
              <span>{nextTier ? nextTier.minBr : userTier.minBr}</span>
            </div>
          </div>
        </div>

        {/* Widget 2: Seasonal Ladder */}
        <div className="rounded-xl border border-slate-800/90 bg-[#10151F] p-5 transition-colors hover:border-slate-700/80 flex flex-col justify-between">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Сезонный ладдер</span>
            <span className="text-[11px] font-medium text-cyan-400">Сезон 1</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
              <TrophyIcon className="h-6 w-6" />
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              Победите в <strong className="text-white">10 матчах</strong> BloxStrike, чтобы
              закрепиться в сезонном рейтинге среди реальных игроков.
            </p>
          </div>

          <div className="mt-4">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-500 ease-out"
                style={{ width: `${(ladderProgress / 10) * 100}%` }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-slate-500">
              <span>0</span>
              <span className="text-slate-300">{ladderProgress}/10</span>
              <span>10</span>
            </div>
          </div>
        </div>

        {/* Widget 3: Real Queue & Host Status */}
        <div className="rounded-xl border border-slate-800/90 bg-[#10151F] p-5 transition-colors hover:border-slate-700/80 flex flex-col justify-between">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Очередь и хостинг</span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 tabular-nums">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Игроков на сайте: {totalRegistered}
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#0B0F17] px-3 py-2">
              <span className="inline-flex items-center gap-2 text-slate-300">
                <ServerIcon className="h-4 w-4 text-purple-400" />
                Статус приватки
              </span>
              <span
                className={`font-semibold ${user?.hasPrivateServer ? "text-purple-300" : "text-slate-500"
                  }`}
              >
                {user ? (user.hasPrivateServer ? "Есть (Приоритет хоста)" : "Нет") : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#0B0F17] px-3 py-2">
              <span className="inline-flex items-center gap-2 text-slate-300">
                <ShieldCheckIcon className="h-4 w-4 text-emerald-400" />
                В поиске ({selectedRegion})
              </span>
              <span className="font-mono font-semibold text-cyan-300 tabular-nums">
                {playersInQueue} / {totalSlots}
              </span>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {/* Party Queue Section */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold tracking-tight text-white">
            {selectedRegion} • {activeMode.teamSize} vs {activeMode.teamSize} Очередь
          </h2>
          <span className="text-xs text-slate-400">{activeMode.title}</span>
        </div>

        <div
          className={`grid gap-3 ${activeMode.teamSize === 5
            ? "grid-cols-2 sm:grid-cols-5"
            : "mx-auto max-w-xl grid-cols-2"
            }`}
        >
          {partySlots.map((slot) => {
            if (slot.isUser) {
              return (
                <div
                  key="user-slot"
                  className="group relative flex h-44 flex-col items-center justify-center rounded-xl border border-cyan-500/35 bg-[#121926] p-4 transition-all duration-200 hover:border-cyan-400/60"
                >
                  {user ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={user.avatarUrl}
                        alt={user.robloxUsername}
                        className="h-16 w-16 rounded-full border-2 border-cyan-400/50 bg-slate-800 object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                      <div className="mt-3 text-center">
                        <div className="text-sm font-bold text-white truncate max-w-[140px]">
                          {user.robloxUsername}
                        </div>
                        <div className="mt-1 flex items-center justify-center gap-1.5">
                          <TierBadge br={user.brRating} size="sm" />
                          <span className="font-mono text-xs text-cyan-300 tabular-nums">
                            {user.brRating} ELO
                          </span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={onRequireAuth}
                      className="flex flex-col items-center gap-2 text-center"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-cyan-500/40 bg-cyan-500/10 text-cyan-400">
                        <CrosshairIcon className="h-5 w-5" />
                      </div>
                      <span className="text-xs font-bold text-cyan-300">Войти через Roblox</span>
                    </button>
                  )}
                </div>
              );
            }

            const invitedFriend = partyMembers[slot.idx];
            if (invitedFriend) {
              return (
                <button
                  key={`ally-${slot.idx}`}
                  type="button"
                  disabled={searching}
                  onClick={() => removeFriendFromSlot(slot.idx)}
                  title="Нажмите, чтобы убрать из пати"
                  className="group flex h-44 flex-col items-center justify-center rounded-xl border border-cyan-500/30 bg-[#121926] p-4 transition-colors duration-150 hover:border-rose-500/50"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={invitedFriend.avatarUrl}
                    alt={invitedFriend.robloxUsername}
                    className="h-14 w-14 rounded-full border border-slate-600 bg-slate-800 object-cover"
                  />
                  <div className="mt-3 text-sm font-bold text-white truncate max-w-[140px]">
                    {invitedFriend.robloxUsername}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <TierBadge br={invitedFriend.brRating} size="sm" />
                    <span className="font-mono text-xs text-cyan-300 tabular-nums">
                      {invitedFriend.brRating} ELO
                    </span>
                  </div>
                  <span className="mt-1 text-[10px] text-slate-500 opacity-0 transition-opacity group-hover:opacity-100">
                    Убрать
                  </span>
                </button>
              );
            }

            return (
              <button
                key={`empty-${slot.idx}`}
                type="button"
                disabled={searching}
                onClick={() => openInviteModal(slot.idx)}
                title="Пригласить друга в пати"
                className="group flex h-44 flex-col items-center justify-center gap-2 rounded-xl border border-slate-800/90 bg-[#10151F] text-slate-600 transition-colors duration-150 hover:border-cyan-500/40 hover:bg-[#141B29] disabled:opacity-50"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  className="h-7 w-7 transition-transform duration-150 group-hover:scale-110 group-hover:text-cyan-400"
                >
                  <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                </svg>
                <span className="text-[11px] font-medium text-slate-500 group-hover:text-slate-300">
                  Пригласить друга
                </span>
              </button>
            );
          })}
        </div>

        {/* Centered Find Match CTA */}
        <div className="flex flex-col items-center gap-3 pt-1">
          {searching ? (
            <div className="flex flex-col items-center gap-2.5 animate-smooth-in">
              <div className="inline-flex items-center gap-3 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-6 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-200">
                  Ожидание игроков ({playersInQueue}/{totalSlots})
                </span>
                <span className="font-mono text-sm font-black tabular-nums text-cyan-400">
                  00:{String(elapsed).padStart(2, "0")}
                </span>
              </div>
              <button
                type="button"
                onClick={cancelSearch}
                className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-6 py-2 text-xs font-bold uppercase tracking-wider text-rose-300 transition hover:bg-rose-500/20"
              >
                Отменить поиск
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={startSearch}
              className="rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 px-10 py-3.5 text-sm font-black uppercase tracking-wider text-slate-950 shadow-lg shadow-cyan-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0"
            >
              {user ? "Найти матч" : "Войти и играть"}
            </button>
          )}
        </div>
      </div>

      {/* Bottom Segmented Switcher: ТИП МАТЧА | КАРТЫ */}
      <div className="space-y-4 pt-2">
        <div className="inline-flex rounded-lg border border-slate-800 bg-[#10151F] p-1">
          <button
            type="button"
            onClick={() => setBottomTab("mode")}
            className={`rounded-md px-5 py-2 text-xs font-black uppercase tracking-wider transition-all duration-200 ${bottomTab === "mode"
              ? "bg-cyan-500 text-slate-950 shadow"
              : "text-slate-400 hover:text-white"
              }`}
          >
            Тип матча
          </button>
          <button
            type="button"
            onClick={() => setBottomTab("maps")}
            className={`rounded-md px-5 py-2 text-xs font-black uppercase tracking-wider transition-all duration-200 ${bottomTab === "maps"
              ? "bg-cyan-500 text-slate-950 shadow"
              : "text-slate-400 hover:text-white"
              }`}
          >
            Карты ({BLOXSTRIKE_MAPS.length})
          </button>
        </div>

        {bottomTab === "mode" ? (
          <div key="mode-panel" className="grid gap-4 lg:grid-cols-12 animate-smooth-in">
            <div className="lg:col-span-7 grid gap-3 sm:grid-cols-3">
              {QUEUE_MODES.map((mode) => {
                const active = selectedMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    disabled={searching}
                    onClick={() => setSelectedMode(mode.id)}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all duration-200 ${active
                      ? "border-cyan-500/60 bg-cyan-500/10"
                      : "border-slate-800/90 bg-[#10151F] hover:border-slate-700"
                      } disabled:opacity-60`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-white">{mode.title}</span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${mode.ranked
                            ? "bg-cyan-500/20 text-cyan-300"
                            : "bg-slate-800 text-slate-400"
                            }`}
                        >
                          {mode.ranked ? "ELO" : "FREE"}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-400">
                        {mode.subtitle}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-2.5 text-[11px] text-slate-500">
                      <span>
                        {mode.teamSize}v{mode.teamSize}
                      </span>
                      <span>{mode.avgWait}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-5 rounded-xl border border-slate-800/90 bg-[#10151F] p-4">
              <div className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                Серверный регион
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {REGIONS.map((r) => {
                  const active = selectedRegion === r.code;
                  return (
                    <button
                      key={r.code}
                      type="button"
                      disabled={searching}
                      onClick={() => setSelectedRegion(r.code)}
                      className={`rounded-lg border px-3 py-2 text-left transition-all duration-150 ${active
                        ? "border-cyan-500/60 bg-cyan-500/10 text-cyan-200"
                        : "border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-700"
                        }`}
                    >
                      <div className="text-xs font-bold">{r.code}</div>
                      <div className="font-mono text-[11px] text-slate-400">{r.ping}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div
            key="maps-panel"
            className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5 animate-smooth-in"
          >
            {BLOXSTRIKE_MAPS.map((map) => (
              <div
                key={map.id}
                className={`rounded-xl border border-slate-800/90 bg-gradient-to-br ${map.accent} p-4 transition-colors hover:border-slate-600`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">{map.name}</span>
                  <span className="font-mono text-[10px] text-slate-400">{map.code}</span>
                </div>
                <div className="mt-1 text-xs text-slate-300">{map.environment}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Invite Friend Modal */}
      {inviteModalSlot !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#10151F] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Пригласить игрока в пати</h3>
              <button
                type="button"
                onClick={() => setInviteModalSlot(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#0B0F17] p-3">
              <div className="text-xs text-slate-400">
                Отправьте ссылку другу для входа в лобби:
              </div>
              <button
                type="button"
                onClick={copyInviteLink}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25"
              >
                <CopyIcon className="w-3.5 h-3.5" />
                {copiedInvite ? "Скопировано!" : "Ссылка"}
              </button>
            </div>

            <div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handlePlayerSearch(e.target.value)}
                placeholder="Поиск игрока по нику Roblox..."
                className="w-full rounded-xl border border-slate-700 bg-[#0B0F17] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="max-h-56 overflow-y-auto space-y-2">
              {searchingPlayers ? (
                <div className="py-6 text-center text-xs text-slate-400">Поиск игроков...</div>
              ) : searchResults.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  Других зарегистрированных игроков пока нет. Поделитесь ссылкой выше, чтобы друг
                  зарегистрировался через Roblox.
                </div>
              ) : (
                searchResults.map((p) => {
                  const alreadyInParty = Object.values(partyMembers).some((m) => m.id === p.id);
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0B0F17] p-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.avatarUrl}
                          alt={p.robloxUsername}
                          className="h-8 w-8 rounded-lg object-cover bg-slate-800"
                        />
                        <div>
                          <div className="text-xs font-bold text-white">{p.robloxUsername}</div>
                          <div className="font-mono text-[11px] text-cyan-300">{p.brRating} ELO</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={alreadyInParty}
                        onClick={() => addFriendToSlot(p)}
                        className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        {alreadyInParty ? "В пати" : "Добавить"}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Match Found Modal */}
      {pendingMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 animate-smooth-in">
          <div className="w-full max-w-md rounded-2xl border border-cyan-500/40 bg-[#10151F] p-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-500/40 bg-cyan-500/15 text-cyan-400">
              <CrosshairIcon className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-black uppercase tracking-wide text-white">
              Матч найден
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {activeMode.title} • {selectedRegion}
            </p>

            <div className="my-5 font-mono text-2xl font-black tabular-nums text-cyan-400">
              {acceptCountdown} сек
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPendingMatch(null)}
                className="rounded-xl border border-slate-700 bg-slate-800/70 py-3 text-sm font-bold text-slate-300 transition hover:bg-slate-800"
              >
                Отклонить
              </button>
              <button
                type="button"
                onClick={acceptMatch}
                className="rounded-xl bg-emerald-500 py-3 text-sm font-black uppercase text-slate-950 transition hover:bg-emerald-400"
              >
                Принять
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

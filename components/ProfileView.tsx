"use client";

import { useState } from "react";
import { getTierForBr, REGIONS, TIERS } from "@/lib/constants";
import { MatchHistoryEntry, PublicUser, RegionCode } from "@/lib/types";
import { CheckIcon, FlameIcon, ServerIcon } from "./Icons";
import { TierBadge } from "./TierBadge";

interface ProfileViewProps {
  user: PublicUser;
  history: MatchHistoryEntry[];
  onUserUpdated?: (user: PublicUser) => void;
}

const ROLES = ["Рифлер", "Снайпер", "Капитан (IGL)", "Опорник", "Люркер"];

export function ProfileView({ user, history, onUserUpdated }: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [region, setRegion] = useState<RegionCode>(user.region);
  const [mainRole, setMainRole] = useState(user.mainRole || "Рифлер");
  const [bio, setBio] = useState(user.bio || "");
  const [hasPrivateServer, setHasPrivateServer] = useState(user.hasPrivateServer);
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg("");
    setErrorMsg("");
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          region,
          mainRole,
          bio,
          hasPrivateServer,
          newPassword: newPassword || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Ошибка сохранения.");
        return;
      }
      if (data.user && onUserUpdated) {
        onUserUpdated(data.user);
      }
      setNewPassword("");
      setStatusMsg("Настройки профиля сохранены.");
      setEditing(false);
    } catch {
      setErrorMsg("Ошибка сети при сохранении.");
    } finally {
      setSaving(false);
    }
  }

  async function syncFromRoblox() {
    setSyncing(true);
    setStatusMsg("");
    setErrorMsg("");
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ syncRoblox: true }),
      });
      const data = await res.json();
      if (res.ok && data.user && onUserUpdated) {
        onUserUpdated(data.user);
        setStatusMsg("Аватар и ник синхронизированы с Roblox.");
      }
    } finally {
      setSyncing(false);
    }
  }

  const tier = getTierForBr(user.brRating);
  const nextTier = TIERS.find((t) => t.level === tier.level + 1);
  const totalMatches = user.wins + user.losses;
  const winrate = totalMatches > 0 ? Math.round((user.wins / totalMatches) * 100) : 0;
  const kd = user.deaths > 0 ? (user.kills / user.deaths).toFixed(2) : user.kills.toFixed(2);

  let progressPct = 100;
  if (nextTier) {
    const span = nextTier.minBr - tier.minBr;
    const current = user.brRating - tier.minBr;
    progressPct = Math.min(100, Math.max(0, Math.round((current / span) * 100)));
  }

  return (
    <div className="space-y-6 animate-smooth-in">
      {/* Header Card */}
      <div className="rounded-2xl border border-white/10 bg-[#110D1B]/85 backdrop-blur-md p-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={user.avatarUrl}
              alt={user.robloxUsername}
              className="h-20 w-20 rounded-xl border border-cyan-500/40 bg-slate-800 object-cover"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-black text-white">{user.robloxUsername}</h2>
                {user.verifiedViaBio && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                    <CheckIcon className="w-3 h-3" />
                    Roblox Bio
                  </span>
                )}
                {user.mainRole && (
                  <span className="rounded-md border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                    {user.mainRole}
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-sm text-slate-400">
                Roblox ID: {user.robloxId} • {user.region}
              </div>
              {user.bio && (
                <p className="mt-1.5 text-xs text-slate-300 max-w-md">{user.bio}</p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <TierBadge br={user.brRating} showName size="md" />
                <button
                  type="button"
                  onClick={() => {
                    setEditing(!editing);
                    setStatusMsg("");
                    setErrorMsg("");
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-semibold text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-300"
                >
                  {editing ? "Скрыть настройки" : "Настроить профиль"}
                </button>
                <button
                  type="button"
                  disabled={syncing}
                  onClick={syncFromRoblox}
                  className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-1 text-xs font-semibold text-slate-400 transition hover:text-white disabled:opacity-50"
                >
                  {syncing ? "Обновление..." : "Обновить из Roblox"}
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#08060D] p-4 min-w-[220px]">
            <div className="flex items-center justify-between text-xs text-[#9B8FB5]">
              <span>Рейтинг ELO</span>
              <span className="font-mono font-bold text-[#FB7185]">{user.brRating} ELO</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#A855F7] to-[#F43F5E] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="mt-1.5 text-[11px] text-slate-400">
              {nextTier
                ? `До ранга ${nextTier.name}: ${nextTier.minBr - user.brRating} ELO`
                : "Максимальный ранг достигнут!"}
            </div>
          </div>
        </div>

        {statusMsg && (
          <div className="mt-4 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="mt-4 rounded-lg border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-300">
            {errorMsg}
          </div>
        )}

        {/* Profile Edit Form */}
        {editing && (
          <form
            onSubmit={saveProfile}
            className="mt-6 rounded-xl border border-slate-800 bg-[#0B0F17] p-5 space-y-4 animate-smooth-in"
          >
            <div className="text-sm font-bold text-white">Настройки профиля</div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                  Регион серверов
                </label>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value as RegionCode)}
                  className="w-full rounded-lg border border-slate-700 bg-[#10151F] px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
                >
                  {REGIONS.map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.code} — {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                  Основная роль
                </label>
                <select
                  value={mainRole}
                  onChange={(e) => setMainRole(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#10151F] px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                  Новый пароль (если хотите сменить)
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Минимум 6 символов"
                  className="w-full rounded-lg border border-slate-700 bg-[#10151F] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                О себе (отображается в профиле)
              </label>
              <input
                type="text"
                maxLength={160}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Например: Ищу тимейтов 1200+ ELO, играю вечером"
                className="w-full rounded-lg border border-slate-700 bg-[#10151F] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <label className="inline-flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasPrivateServer}
                  onChange={(e) => setHasPrivateServer(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-cyan-500"
                />
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                  <ServerIcon className="w-3.5 h-3.5 text-purple-400" />
                  У меня есть приватка (могу хостить матчи)
                </span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-gradient-to-r from-[#9333EA] to-[#F43F5E] px-5 py-2 text-xs font-black text-white transition hover:brightness-110 disabled:opacity-50"
                >
                  {saving ? "Сохранение..." : "Сохранить"}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Stats Grid */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
            <div className="text-xs text-slate-400">Матчей сыграно</div>
            <div className="mt-1 text-xl font-black tabular-nums text-white">{totalMatches}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
            <div className="text-xs text-slate-400">Винрейт</div>
            <div className="mt-1 text-xl font-black tabular-nums text-emerald-400">{winrate}%</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
            <div className="text-xs text-slate-400">Средний K/D</div>
            <div className="mt-1 text-xl font-black tabular-nums text-cyan-300">{kd}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
            <div className="text-xs text-slate-400">Серия побед</div>
            <div className="mt-1 flex items-center gap-2 text-xl font-black tabular-nums text-amber-400">
              <span>{user.winStreak}</span>
              <FlameIcon className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {/* Match History */}
      <div className="rounded-2xl border border-white/10 bg-[#110D1B]/85 backdrop-blur-md overflow-hidden">
        <div className="border-b border-slate-800 px-6 py-4">
          <h3 className="text-base font-bold text-white">История матчей</h3>
        </div>

        {history.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            Вы ещё не сыграли ни одного матча. Перейдите во вкладку «Играть» и найдите свой первый
            матч в BloxStrike!
          </div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {history.map((h) => (
              <div
                key={h.matchId}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 hover:bg-slate-800/25"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-black uppercase ${
                      h.won
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                        : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                    }`}
                  >
                    {h.won ? "Победа" : "Поражение"}
                  </span>
                  <div>
                    <div className="text-sm font-bold text-white">{h.mapName}</div>
                    <div className="text-xs text-slate-400">
                      {h.matchId} • {new Date(h.playedAt).toLocaleString("ru-RU")}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="font-mono text-sm font-bold text-white">
                    {h.scoreAlpha} : {h.scoreBravo}
                  </div>
                  <div className="font-mono text-xs text-slate-300">
                    {h.kills}K / {h.deaths}D
                  </div>
                  <div
                    className={`font-mono text-sm font-bold min-w-[65px] text-right ${
                      h.brDelta > 0
                        ? "text-emerald-400"
                        : h.brDelta < 0
                        ? "text-rose-400"
                        : "text-slate-400"
                    }`}
                  >
                    {h.brDelta > 0 ? `+${h.brDelta}` : h.brDelta} ELO
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

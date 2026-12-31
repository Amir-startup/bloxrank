"use client";

import { useEffect, useState } from "react";
import { PublicUser } from "@/lib/types";
import { TierBadge } from "./TierBadge";

interface LeaderboardViewProps {
  currentUserId?: string;
}

export function LeaderboardView({ currentUserId }: LeaderboardViewProps) {
  const [players, setPlayers] = useState<PublicUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((r) => r.json())
      .then((data) => {
        setPlayers(data.players || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
        <div className="rounded-2xl border border-white/10 bg-[#110D1B]/85 backdrop-blur-md p-8 text-center text-sm text-[#9B8FB5]">
        Загрузка таблицы лидеров...
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#110D1B]/85 backdrop-blur-md overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
        <div>
          <h2 className="text-lg font-black text-[#F5F3FF]">Таблица лидеров BloxStrike</h2>
          <p className="text-xs text-[#9B8FB5]">Топ игроков по рейтингу ELO в текущем сезоне</p>
        </div>
        <span className="rounded-lg border border-[#F43F5E]/40 bg-gradient-to-r from-[#A855F7]/20 to-[#F43F5E]/20 px-3 py-1 text-xs font-bold text-[#FB7185]">
          Сезон 1
        </span>
      </div>

      <div className="overflow-x-auto">
        {players.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            Пока нет зарегистрированных игроков. Войдите через свой аккаунт Roblox, чтобы открыть
            сезонную таблицу лидеров.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 bg-[#0D131F] text-xs uppercase text-slate-400">
            <tr>
              <th className="px-6 py-3">#</th>
              <th className="px-6 py-3">Игрок (Roblox)</th>
              <th className="px-6 py-3">Ранг</th>
              <th className="px-6 py-3">ELO</th>
              <th className="px-6 py-3">Матчи</th>
              <th className="px-6 py-3">Винрейт</th>
              <th className="px-6 py-3">K/D</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {players.map((p, idx) => {
              const total = p.wins + p.losses;
              const winrate = total > 0 ? Math.round((p.wins / total) * 100) : 0;
              const kd = p.deaths > 0 ? (p.kills / p.deaths).toFixed(2) : p.kills.toFixed(2);
              const isMe = currentUserId === p.id;

              return (
                <tr
                  key={p.id}
                  className={
                    isMe
                      ? "bg-cyan-500/10"
                      : "hover:bg-slate-800/30 transition"
                  }
                >
                  <td className="px-6 py-3.5 font-mono font-bold tabular-nums">
                    {idx === 0 ? (
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-amber-400/50 bg-amber-400/15 text-xs text-amber-300">
                        1
                      </span>
                    ) : idx === 1 ? (
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-300/40 bg-slate-300/10 text-xs text-slate-200">
                        2
                      </span>
                    ) : idx === 2 ? (
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-orange-400/40 bg-orange-400/10 text-xs text-orange-300">
                        3
                      </span>
                    ) : (
                      <span className="text-slate-400 pl-1">#{idx + 1}</span>
                    )}
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.avatarUrl}
                        alt={p.robloxUsername}
                        className="h-8 w-8 rounded-lg object-cover bg-slate-800"
                      />
                      <div>
                        <div className="font-bold text-white flex items-center gap-1.5">
                          {p.robloxUsername}
                          {isMe && (
                            <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] text-cyan-300">
                              ВЫ
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">ID: {p.robloxId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3.5">
                    <TierBadge br={p.brRating} showName size="sm" />
                  </td>
                  <td className="px-6 py-3.5 font-mono font-bold text-[#FB7185]">{p.brRating}</td>
                  <td className="px-6 py-3.5 text-slate-300">
                    {p.wins}W / {p.losses}L
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-emerald-400">{winrate}%</td>
                  <td className="px-6 py-3.5 font-mono text-slate-300">{kd}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        )}
      </div>
    </div>
  );
}

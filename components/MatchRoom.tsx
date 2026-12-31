"use client";

import { useState } from "react";
import { BLOXSTRIKE_MAPS, QUEUE_MODES } from "@/lib/constants";
import { MatchPlayer, MatchRoom, PublicUser } from "@/lib/types";
import { ArrowLeftIcon, CopyIcon } from "./Icons";
import { TierBadge } from "./TierBadge";

interface MatchRoomProps {
  match: MatchRoom;
  currentUser: PublicUser | null;
  onMatchUpdated: (match: MatchRoom, updatedUser?: PublicUser | null) => void;
  onExitRoom: () => void;
}

export function MatchRoomView({
  match,
  currentUser,
  onMatchUpdated,
  onExitRoom,
}: MatchRoomProps) {
  const [chatInput, setChatInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [copiedServer, setCopiedServer] = useState(false);

  const modeInfo = QUEUE_MODES.find((m) => m.id === match.mode) || QUEUE_MODES[0];
  const selectedMapInfo = BLOXSTRIKE_MAPS.find((m) => m.id === match.selectedMap);
  const hostPlayer = [...match.teamAlpha, ...match.teamBravo].find(
    (p) => p.id === match.hostPlayerId || p.isHost
  );

  async function sendAction(payload: Record<string, unknown>) {
    setBusy(true);
    try {
      const res = await fetch("/api/matchmaking/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matchId: match.id, ...payload }),
      });
      const data = await res.json();
      if (res.ok && data.match) {
        onMatchUpdated(data.match, data.user);
      }
    } finally {
      setBusy(false);
    }
  }

  function handleCopyServer() {
    navigator.clipboard.writeText(match.serverCode);
    setCopiedServer(true);
    setTimeout(() => setCopiedServer(false), 1800);
  }

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim() || busy) return;
    const msg = chatInput;
    setChatInput("");
    sendAction({ action: "send_chat", message: msg });
  }

  function renderTeamList(players: MatchPlayer[], teamName: string, accent: "purple" | "rose") {
    const borderColor = accent === "purple" ? "border-purple-500/35" : "border-rose-500/35";
    const titleColor = accent === "purple" ? "text-purple-400" : "text-rose-400";

    return (
      <div className={`rounded-2xl border ${borderColor} bg-[#110D1B]/90 p-4 space-y-3`}>
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <span className={`text-sm font-black uppercase tracking-wider ${titleColor}`}>
            {teamName}
          </span>
          <span className="text-xs text-slate-400">
            Ср. ELO:{" "}
            {Math.round(players.reduce((sum, p) => sum + p.brRating, 0) / players.length)}
          </span>
        </div>

        <div className="space-y-2">
          {players.map((p) => {
            const isMe = currentUser?.id === p.id;
            return (
              <div
                key={p.id}
                className={`flex items-center justify-between rounded-xl border p-2.5 ${
                  isMe
                    ? "border-purple-500/50 bg-purple-500/12"
                    : "border-white/10 bg-[#08060D]"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.avatarUrl}
                    alt={p.username}
                    className="h-9 w-9 rounded-lg object-cover bg-slate-800 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-xs font-bold text-white">
                        {p.username}
                      </span>
                      {p.isCaptain && (
                        <span
                          title="Капитан команды (макс. ELO в команде)"
                          className="rounded bg-amber-500/20 px-1 py-0.5 text-[9px] font-bold text-amber-300"
                        >
                          CPT
                        </span>
                      )}
                      {p.isHost && (
                        <span
                          title="Хост приватного сервера"
                          className="rounded bg-purple-500/25 border border-purple-500/40 px-1 py-0.5 text-[9px] font-bold text-purple-200"
                        >
                          HOST
                        </span>
                      )}
                      {isMe && (
                        <span className="rounded bg-purple-500/20 px-1 py-0.5 text-[9px] font-bold text-purple-300">
                          ВЫ
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <span>{p.brRating} ELO</span>
                      {p.hasPrivateServer && (
                        <span className="text-[10px] text-purple-300">• Приватка</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {match.phase === "finished" && p.kills !== undefined && (
                    <span className="font-mono text-xs text-slate-300">
                      {p.kills}/{p.deaths}/{p.assists}
                    </span>
                  )}
                  <TierBadge br={p.brRating} size="sm" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Match Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#110D1B]/90 px-6 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onExitRoom}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10"
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            В лобби
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-black text-white">{match.id}</span>
              <span className="rounded bg-purple-500/20 px-2 py-0.5 text-[11px] font-bold text-purple-300">
                {modeInfo.title}
              </span>
              <span className="text-xs text-slate-400">{match.region}</span>
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              {match.phase === "veto" && "Фаза 1/3: Бан карт (выбирает капитан Alpha)"}
              {match.phase === "ready" && "Фаза 2/3: Сервер BloxStrike готов к подключению"}
              {match.phase === "finished" && "Фаза 3/3: Матч завершён"}
            </div>
          </div>
        </div>

        {match.phase === "finished" ? (
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="font-mono text-2xl font-black text-white">
                <span className="text-purple-400">{match.scoreAlpha}</span> :{" "}
                <span className="text-rose-400">{match.scoreBravo}</span>
              </div>
              <div
                className={`text-xs font-bold ${
                  match.brDelta > 0
                    ? "text-emerald-400"
                    : match.brDelta < 0
                    ? "text-rose-400"
                    : "text-slate-400"
                }`}
              >
                {match.brDelta > 0
                  ? `+${match.brDelta} ELO (Победа)`
                  : match.brDelta < 0
                  ? `${match.brDelta} ELO (Поражение)`
                  : "Без изменения ELO"}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-300">
            {match.phase === "veto" ? "ИДЁТ VETO КАРТ" : "СЕРВЕР ОНЛАЙН"}
          </div>
        )}
      </div>

      {/* Main 3-Column Match Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Team Alpha */}
        <div className="lg:col-span-3">{renderTeamList(match.teamAlpha, "Team Alpha", "purple")}</div>

        {/* Center: Host Info / Map Veto / Server Connect / Chat */}
        <div className="lg:col-span-6 space-y-6">
          {hostPlayer && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-purple-500/35 bg-purple-500/10 px-4 py-3">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={hostPlayer.avatarUrl}
                  alt={hostPlayer.username}
                  className="h-9 w-9 rounded-lg border border-purple-400/40 object-cover"
                />
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <span>Хост приватки: {hostPlayer.username}</span>
                    <span className="rounded bg-purple-500/30 px-1.5 py-0.5 text-[10px] text-purple-200">
                      {hostPlayer.brRating} ELO
                    </span>
                  </div>
                  <div className="text-[11px] text-purple-200/80">
                    {match.hostReason === "private_server_highest_br"
                      ? "Выбран автоматически: максимальный уровень/Elo среди игроков с приваткой"
                      : "Ни у кого нет приватки — назначен игрок с максимальным ELO"}
                  </div>
                </div>
              </div>
              <TierBadge br={hostPlayer.brRating} size="sm" />
            </div>
          )}

          {match.phase === "veto" && (
            <div className="rounded-2xl border border-white/10 bg-[#110D1B]/90 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-wider text-white">
                  Выбор карты (Бан)
                </h3>
                <span className="text-xs font-semibold text-rose-400">
                  Осталось карт: {match.availableMaps.length}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Нажмите на карту, чтобы забанить её. Капитан Team Bravo забанит следующую карту
                автоматически, пока не останется 1 решающая карта.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {BLOXSTRIKE_MAPS.map((map) => {
                  const isAvailable = match.availableMaps.includes(map.id);
                  const banInfo = match.bannedMaps.find((b) => b.mapId === map.id);
                  return (
                    <button
                      key={map.id}
                      type="button"
                      disabled={!isAvailable || busy}
                      onClick={() => sendAction({ action: "veto_ban", mapId: map.id })}
                      className={`relative overflow-hidden rounded-xl border p-3.5 text-left transition ${
                        isAvailable
                          ? `border-white/15 bg-gradient-to-br ${map.accent} hover:border-rose-400`
                          : "border-white/5 bg-[#08060D] opacity-45 cursor-not-allowed"
                      }`}
                    >
                      <div className="text-sm font-bold text-white">{map.name}</div>
                      <div className="text-[11px] text-slate-300 mt-0.5">{map.environment}</div>
                      {banInfo && (
                        <div className="mt-2 inline-block rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
                          БАН ({banInfo.bannedBy === "alpha" ? "Alpha" : "Bravo"})
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {match.phase === "ready" && (
            <div className="rounded-2xl border border-purple-500/40 bg-[#110D1B]/90 p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
                    Карта определена
                  </span>
                  <h3 className="text-2xl font-black text-white">
                    {selectedMapInfo?.name || match.selectedMap}
                  </h3>
                  <p className="text-xs text-slate-400">{selectedMapInfo?.environment}</p>
                </div>

                <a
                  href={`roblox://placeId=${match.robloxPlaceId}`}
                  className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-black uppercase text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
                >
                  Запустить BloxStrike
                </a>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#08060D] p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] text-slate-400">Код приватного сервера Roblox</div>
                  <div className="font-mono text-sm font-bold text-purple-300">
                    {match.serverCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyServer}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                >
                  <CopyIcon className="w-3.5 h-3.5" />
                  {copiedServer ? "Скопировано!" : "Копировать"}
                </button>
              </div>

              <div className="border-t border-slate-800 pt-4 space-y-2.5">
                <div className="text-xs font-semibold text-slate-300">
                  Завершение / Тест результата матча:
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => sendAction({ action: "finish_match", outcome: "win" })}
                    className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 py-2.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    Победа Alpha
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => sendAction({ action: "finish_match", outcome: "loss" })}
                    className="rounded-xl border border-rose-500/40 bg-rose-500/15 py-2.5 text-xs font-bold text-rose-300 hover:bg-rose-500/25"
                  >
                    Победа Bravo
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => sendAction({ action: "finish_match", outcome: "random" })}
                    className="rounded-xl border border-purple-500/40 bg-purple-500/15 py-2.5 text-xs font-bold text-purple-300 hover:bg-purple-500/25"
                  >
                    Случайный исход
                  </button>
                </div>
              </div>
            </div>
          )}

          {match.phase === "finished" && (
            <div className="rounded-2xl border border-white/10 bg-[#110D1B]/90 p-6 text-center space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Итоги матча • {selectedMapInfo?.name}
              </div>
              <div className="text-3xl font-black text-white">
                {match.winner === "alpha" ? "Победа Team Alpha!" : "Победа Team Bravo"}
              </div>
              <p className="text-sm text-slate-400">
                Статистика K/D/A и рейтинг ELO обновлены в вашем профиле и таблице лидеров.
              </p>
              <button
                type="button"
                onClick={onExitRoom}
                className="rounded-xl bg-gradient-to-r from-[#9333EA] to-[#F43F5E] px-6 py-2.5 text-sm font-bold text-white hover:brightness-110"
              >
                Вернуться в матчмейкинг
              </button>
            </div>
          )}

          {/* Match Chat */}
          <div className="rounded-2xl border border-white/10 bg-[#110D1B]/90 p-4 flex flex-col h-64">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 pb-2 border-b border-white/10">
              Чат комнаты
            </div>
            <div className="flex-1 overflow-y-auto py-3 space-y-2 text-xs">
              {match.chat.map((msg) => (
                <div key={msg.id} className="leading-relaxed">
                  {msg.isSystem ? (
                    <span className="text-purple-300 font-medium">[Система] {msg.text}</span>
                  ) : (
                    <span>
                      <strong className="text-white">{msg.sender}:</strong>{" "}
                      <span className="text-slate-300">{msg.text}</span>
                    </span>
                  )}
                </div>
              ))}
            </div>
            <form onSubmit={handleSendChat} className="flex gap-2 pt-2 border-t border-white/10">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Написать сообщение..."
                className="flex-1 rounded-xl border border-white/10 bg-[#08060D] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-rose-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700"
              >
                Отправить
              </button>
            </form>
          </div>
        </div>

        {/* Team Bravo */}
        <div className="lg:col-span-3">{renderTeamList(match.teamBravo, "Team Bravo", "rose")}</div>
      </div>
    </div>
  );
}

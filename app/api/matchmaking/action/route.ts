import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { BLOXSTRIKE_MAPS, QUEUE_MODES } from "@/lib/constants";
import { mutateDb, toPublicUser } from "@/lib/db";
import { MatchRoom, PublicUser } from "@/lib/types";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Требуется авторизация." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      matchId?: string;
      action?: "veto_ban" | "send_chat" | "finish_match";
      mapId?: string;
      message?: string;
      outcome?: "win" | "loss" | "random";
    };

    const { matchId, action } = body;
    if (!matchId || !action) {
      return NextResponse.json({ error: "Некорректные параметры запроса." }, { status: 400 });
    }

    let updatedMatch: MatchRoom | null = null;
    let updatedUser: PublicUser | null = null;

    await mutateDb((db) => {
      const match = db.matches.find((m) => m.id === matchId);
      if (!match) return;

      if (action === "veto_ban") {
        if (match.phase !== "veto" || !body.mapId) {
          updatedMatch = match;
          return;
        }
        if (!match.availableMaps.includes(body.mapId)) {
          updatedMatch = match;
          return;
        }

        // Alpha (user) bans selected map
        match.availableMaps = match.availableMaps.filter((id) => id !== body.mapId);
        match.bannedMaps.push({ mapId: body.mapId, bannedBy: "alpha" });
        const bannedMapInfo = BLOXSTRIKE_MAPS.find((m) => m.id === body.mapId);
        match.chat.push({
          id: crypto.randomUUID(),
          sender: "Veto",
          text: `Team Alpha забанила карту ${bannedMapInfo?.name || body.mapId}`,
          timestamp: new Date().toISOString(),
          isSystem: true,
        });

        // If more than 1 map left, Bravo captain bans one automatically
        if (match.availableMaps.length > 1) {
          const randomIndex = Math.floor(Math.random() * match.availableMaps.length);
          const bravoBan = match.availableMaps[randomIndex];
          match.availableMaps = match.availableMaps.filter((id) => id !== bravoBan);
          match.bannedMaps.push({ mapId: bravoBan, bannedBy: "bravo" });
          const bravoMapInfo = BLOXSTRIKE_MAPS.find((m) => m.id === bravoBan);
          match.chat.push({
            id: crypto.randomUUID(),
            sender: "Veto",
            text: `Team Bravo забанила карту ${bravoMapInfo?.name || bravoBan}`,
            timestamp: new Date().toISOString(),
            isSystem: true,
          });
        }

        if (match.availableMaps.length === 1) {
          match.selectedMap = match.availableMaps[0];
          match.phase = "ready";
          const decider = BLOXSTRIKE_MAPS.find((m) => m.id === match.selectedMap);
          match.chat.push({
            id: crypto.randomUUID(),
            sender: "BloxRank System",
            text: `Выбрана карта: ${decider?.name || match.selectedMap}! Сервер ${match.serverCode} готов к подключению в BloxStrike.`,
            timestamp: new Date().toISOString(),
            isSystem: true,
          });
        }

        updatedMatch = match;
        return;
      }

      if (action === "send_chat") {
        const text = body.message?.trim();
        if (text) {
          match.chat.push({
            id: crypto.randomUUID(),
            sender: user.robloxUsername,
            text: text.slice(0, 240),
            timestamp: new Date().toISOString(),
          });
        }
        updatedMatch = match;
        return;
      }

      if (action === "finish_match") {
        if (match.phase === "finished") {
          updatedMatch = match;
          return;
        }

        // If user clicked finish early during veto, auto-pick first available map
        if (!match.selectedMap && match.availableMaps.length > 0) {
          match.selectedMap = match.availableMaps[0];
        }

        const modeConfig = QUEUE_MODES.find((m) => m.id === match.mode) || QUEUE_MODES[0];
        const targetRounds = match.mode === "2v2_wingman" ? 9 : 13;
        const userWon =
          body.outcome === "win"
            ? true
            : body.outcome === "loss"
            ? false
            : Math.random() >= 0.45;

        const loserRounds = Math.floor(Math.random() * (targetRounds - 2)) + 2;
        match.scoreAlpha = userWon ? targetRounds : loserRounds;
        match.scoreBravo = userWon ? loserRounds : targetRounds;
        match.winner = userWon ? "alpha" : "bravo";
        match.phase = "finished";
        match.finishedAt = new Date().toISOString();

        // Generate realistic K/D/A for all players
        const assignStats = (players: typeof match.teamAlpha, isWinnerTeam: boolean) => {
          players.forEach((p) => {
            const baseKills = match.mode === "2v2_wingman" ? 7 : 14;
            p.kills = Math.max(
              3,
              baseKills + (isWinnerTeam ? 4 : -1) + Math.floor(Math.random() * 10) - 4
            );
            p.deaths = Math.max(
              3,
              baseKills + (isWinnerTeam ? -2 : 3) + Math.floor(Math.random() * 8) - 4
            );
            p.assists = Math.floor(Math.random() * 7) + 1;
          });
        };

        assignStats(match.teamAlpha, userWon);
        assignStats(match.teamBravo, !userWon);

        const userMatchStats = match.teamAlpha.find((p) => p.id === user.id);
        const userKills = userMatchStats?.kills || 16;
        const userDeaths = userMatchStats?.deaths || 12;

        const delta = modeConfig.ranked
          ? userWon
            ? 24 + Math.floor(Math.random() * 6)
            : -(20 + Math.floor(Math.random() * 6))
          : 0;

        match.brDelta = delta;

        const dbUser = db.users.find((u) => u.id === user.id);
        if (dbUser) {
          dbUser.brRating = Math.max(100, dbUser.brRating + delta);
          if (userWon) {
            dbUser.wins += 1;
            dbUser.winStreak += 1;
          } else {
            dbUser.losses += 1;
            dbUser.winStreak = 0;
          }
          dbUser.kills += userKills;
          dbUser.deaths += userDeaths;
          updatedUser = toPublicUser(dbUser);

          const mapObj = BLOXSTRIKE_MAPS.find((m) => m.id === match.selectedMap);
          db.history.unshift({
            matchId: match.id,
            userId: dbUser.id,
            mode: match.mode,
            mapName: mapObj?.name || "Oasis",
            won: userWon,
            scoreAlpha: match.scoreAlpha,
            scoreBravo: match.scoreBravo,
            userTeam: "alpha",
            brDelta: delta,
            brAfter: dbUser.brRating,
            kills: userKills,
            deaths: userDeaths,
            playedAt: match.finishedAt,
          });
        }

        match.chat.push({
          id: crypto.randomUUID(),
          sender: "BloxRank System",
          text: `Матч завершён со счётом ${match.scoreAlpha}:${match.scoreBravo}. ${
            delta !== 0
              ? `Изменение рейтинга: ${delta > 0 ? `+${delta}` : delta} ELO.`
              : "Безрейтинговый матч."
          }`,
          timestamp: new Date().toISOString(),
          isSystem: true,
        });

        updatedMatch = match;
      }
    });

    if (!updatedMatch) {
      return NextResponse.json({ error: "Матч не найден." }, { status: 404 });
    }

    return NextResponse.json({ match: updatedMatch, user: updatedUser });
  } catch {
    return NextResponse.json({ error: "Ошибка обработки действия." }, { status: 500 });
  }
}

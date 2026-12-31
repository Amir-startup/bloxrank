import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { BLOXSTRIKE_MAPS, QUEUE_MODES } from "@/lib/constants";
import { mutateDb, readDb } from "@/lib/db";
import { MatchPlayer, MatchRoom, QueueEntry, QueueMode, RegionCode } from "@/lib/types";

function buildRealMatch(
  entries: QueueEntry[],
  mode: QueueMode,
  region: RegionCode
): MatchRoom {
  const modeConfig = QUEUE_MODES.find((m) => m.id === mode) || QUEUE_MODES[0];

  // Sort all real players from highest ELO to lowest ELO
  const sortedPlayers: MatchPlayer[] = [...entries]
    .sort((a, b) => b.brRating - a.brRating)
    .map((e) => ({
      id: e.userId,
      robloxId: e.robloxId,
      username: e.username,
      displayName: e.username,
      avatarUrl: e.avatarUrl,
      brRating: e.brRating,
      isCaptain: false,
      hasPrivateServer: e.hasPrivateServer,
      isBot: false,
    }));

  // Balanced snake draft into Team Alpha and Team Bravo
  const teamAlpha: MatchPlayer[] = [];
  const teamBravo: MatchPlayer[] = [];
  sortedPlayers.forEach((player, idx) => {
    const pair = Math.floor(idx / 2);
    const pickAlpha = pair % 2 === 0 ? idx % 2 === 0 : idx % 2 === 1;
    if (pickAlpha) {
      teamAlpha.push(player);
    } else {
      teamBravo.push(player);
    }
  });

  teamAlpha.sort((a, b) => b.brRating - a.brRating);
  teamBravo.sort((a, b) => b.brRating - a.brRating);
  if (teamAlpha[0]) teamAlpha[0].isCaptain = true;
  if (teamBravo[0]) teamBravo[0].isCaptain = true;

  // Auto-select Host: highest ELO player who owns a private server
  const privateOwners = sortedPlayers
    .filter((p) => p.hasPrivateServer)
    .sort((a, b) => b.brRating - a.brRating);

  let hostPlayer: MatchPlayer | undefined;
  let hostReason: "private_server_highest_br" | "fallback_highest_br" =
    "private_server_highest_br";

  if (privateOwners.length > 0) {
    hostPlayer = privateOwners[0];
  } else {
    hostPlayer = sortedPlayers[0];
    hostReason = "fallback_highest_br";
  }

  if (hostPlayer) {
    hostPlayer.isHost = true;
  }

  const matchId = `BR-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const serverCode = `BLOX-${crypto.randomBytes(2).toString("hex").toUpperCase()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;

  const hostAnnouncement = hostPlayer
    ? hostReason === "private_server_highest_br"
      ? `Хост матча выбран автоматически: ${hostPlayer.username} (${hostPlayer.brRating} ELO — макс. уровень среди владельцев приватки).`
      : `Ни у кого не отмечена приватка. Временный хост по макс. рейтингу: ${hostPlayer.username} (${hostPlayer.brRating} ELO).`
    : "";

  return {
    id: matchId,
    mode,
    region,
    phase: "veto",
    teamAlpha,
    teamBravo,
    availableMaps: BLOXSTRIKE_MAPS.map((m) => m.id),
    bannedMaps: [],
    selectedMap: null,
    vetoTurn: "alpha",
    serverCode,
    robloxPlaceId: "18492038142",
    hostPlayerId: hostPlayer?.id || null,
    hostReason,
    winner: null,
    scoreAlpha: 0,
    scoreBravo: 0,
    brDelta: 0,
    chat: [
      {
        id: crypto.randomUUID(),
        sender: "BloxRank System",
        text: `Матч ${matchId} создан (${modeConfig.title}, ${region}). ${hostAnnouncement}`,
        timestamp: new Date().toISOString(),
        isSystem: true,
      },
    ],
    createdAt: new Date().toISOString(),
  };
}

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  const modeParam = (req.nextUrl.searchParams.get("mode") as QueueMode) || "5v5_ranked";
  const regionParam = (req.nextUrl.searchParams.get("region") as RegionCode) || "EU-East";

  const modeConfig = QUEUE_MODES.find((m) => m.id === modeParam) || QUEUE_MODES[0];
  const neededPlayers = modeConfig.teamSize * 2;

  const db = await readDb();
  const now = Date.now();
  const activeQueue = db.queue.filter(
    (q) => !q.matchId && now - new Date(q.joinedAt).getTime() < 1000 * 60 * 15
  );

  const matchingQueueCount = activeQueue.filter(
    (q) => q.mode === modeParam && q.region === regionParam
  ).length;

  let myEntry: QueueEntry | undefined;
  let foundMatch: MatchRoom | null = null;

  if (user) {
    myEntry = db.queue.find((q) => q.userId === user.id);
    if (myEntry?.matchId) {
      foundMatch = db.matches.find((m) => m.id === myEntry?.matchId) || null;
      // Clean up consumed queue entry
      await mutateDb((draft) => {
        draft.queue = draft.queue.filter((q) => q.userId !== user.id);
      });
    }
  }

  return NextResponse.json({
    inQueue: Boolean(myEntry && !myEntry.matchId),
    playersInQueue: matchingQueueCount,
    neededPlayers,
    totalRegistered: db.users.length,
    match: foundMatch,
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Войдите через аккаунт Roblox для поиска матча." },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as {
      action: "join" | "leave";
      mode?: QueueMode;
      region?: RegionCode;
    };

    const mode: QueueMode = body.mode || "5v5_ranked";
    const region: RegionCode = body.region || user.region || "EU-East";
    const modeConfig = QUEUE_MODES.find((m) => m.id === mode) || QUEUE_MODES[0];
    const neededPlayers = modeConfig.teamSize * 2;

    let createdMatch: MatchRoom | null = null;
    let playersInQueue = 0;

    await mutateDb((db) => {
      const now = Date.now();
      db.queue = db.queue.filter(
        (q) =>
          q.userId !== user.id &&
          (Boolean(q.matchId) || now - new Date(q.joinedAt).getTime() < 1000 * 60 * 15)
      );

      if (body.action === "leave") {
        playersInQueue = db.queue.filter(
          (q) => q.mode === mode && q.region === region && !q.matchId
        ).length;
        return;
      }

      db.queue.push({
        userId: user.id,
        robloxId: user.robloxId,
        username: user.robloxUsername,
        avatarUrl: user.avatarUrl,
        brRating: user.brRating,
        hasPrivateServer: user.hasPrivateServer,
        mode,
        region,
        joinedAt: new Date().toISOString(),
      });

      const candidates = db.queue.filter(
        (q) => q.mode === mode && q.region === region && !q.matchId
      );

      if (candidates.length >= neededPlayers) {
        const matchedEntries = candidates.slice(0, neededPlayers);
        const match = buildRealMatch(matchedEntries, mode, region);
        db.matches.unshift(match);
        if (db.matches.length > 50) {
          db.matches = db.matches.slice(0, 50);
        }

        const matchedIds = new Set(matchedEntries.map((e) => e.userId));
        db.queue.forEach((q) => {
          if (matchedIds.has(q.userId)) {
            q.matchId = match.id;
          }
        });

        createdMatch = match;
        playersInQueue = candidates.length - neededPlayers;
      } else {
        playersInQueue = candidates.length;
      }
    });

    return NextResponse.json({
      inQueue: body.action === "join" && !createdMatch,
      playersInQueue,
      neededPlayers,
      match: createdMatch,
    });
  } catch {
    return NextResponse.json({ error: "Ошибка очереди матчмейкинга." }, { status: 500 });
  }
}

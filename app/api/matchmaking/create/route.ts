import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { QUEUE_MODES } from "@/lib/constants";
import { readDb } from "@/lib/db";
import { QueueMode } from "@/lib/types";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Необходимо войти через аккаунт Roblox для поиска матча." },
      { status: 401 }
    );
  }

  const body = (await req.json()) as { mode?: QueueMode };
  const mode: QueueMode = body.mode || "5v5_ranked";
  const modeConfig = QUEUE_MODES.find((m) => m.id === mode) || QUEUE_MODES[0];
  const neededPlayers = modeConfig.teamSize * 2;

  const db = await readDb();
  const activeInQueue = db.queue.filter((q) => q.mode === mode && !q.matchId).length;

  return NextResponse.json(
    {
      error: `Для запуска матча нужны реальные игроки (${activeInQueue}/${neededPlayers} в очереди). Используйте очередь /api/matchmaking/queue.`,
    },
    { status: 400 }
  );
}

import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readDb, toPublicUser } from "@/lib/db";

export async function GET(req: NextRequest) {
  const current = await getCurrentUser();
  const q = (req.nextUrl.searchParams.get("q") || "").trim().toLowerCase();

  const db = await readDb();
  const players = db.users
    .filter((u) => u.id !== current?.id)
    .filter((u) => !q || u.robloxUsername.toLowerCase().includes(q))
    .sort((a, b) => b.brRating - a.brRating)
    .slice(0, 12)
    .map(toPublicUser);

  return NextResponse.json({ players });
}

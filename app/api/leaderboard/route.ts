import { NextResponse } from "next/server";
import { readDb, toPublicUser } from "@/lib/db";

export async function GET() {
  const db = await readDb();
  const players = db.users
    .map(toPublicUser)
    .sort((a, b) => b.brRating - a.brRating)
    .slice(0, 50);

  return NextResponse.json({ players });
}

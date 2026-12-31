import { NextRequest, NextResponse } from "next/server";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { readDb, toPublicUser } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { robloxUsername?: string; password?: string };
    const username = body.robloxUsername?.trim() || "";
    const password = body.password || "";

    if (!username || !password) {
      return NextResponse.json(
        { error: "Введите никнейм Roblox и пароль." },
        { status: 400 }
      );
    }

    const db = await readDb();
    const user = db.users.find(
      (u) => u.robloxUsername.toLowerCase() === username.toLowerCase()
    );

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Неверный никнейм Roblox или пароль." },
        { status: 401 }
      );
    }

    await setSessionCookie(user.id);
    return NextResponse.json({ user: toPublicUser(user) });
  } catch {
    return NextResponse.json({ error: "Ошибка входа." }, { status: 500 });
  }
}

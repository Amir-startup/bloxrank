import { NextRequest, NextResponse } from "next/server";
import { lookupRobloxUserByUsername } from "@/lib/roblox";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { username?: string };
    const username = body.username?.trim() || "";

    if (username.length < 3 || username.length > 20 || !/^[a-zA-Z0-9_]+$/.test(username)) {
      return NextResponse.json(
        { error: "Введите корректный никнейм Roblox (3–20 символов, буквы, цифры, _)." },
        { status: 400 }
      );
    }

    const profile = await lookupRobloxUserByUsername(username);
    if (!profile) {
      return NextResponse.json(
        { error: "Игрок с таким никнеймом в Roblox не найден." },
        { status: 404 }
      );
    }

    const verificationCode = `BLOXRANK-${profile.id.toString().slice(-4)}-${Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase()}`;

    return NextResponse.json({
      profile,
      verificationCode,
    });
  } catch {
    return NextResponse.json({ error: "Ошибка при поиске профиля Roblox." }, { status: 500 });
  }
}

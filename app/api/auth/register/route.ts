import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { buildDefaultAvatar, mutateDb, readDb, toPublicUser } from "@/lib/db";
import { checkRobloxBioContainsCode, lookupRobloxUserByUsername } from "@/lib/roblox";
import { RegionCode, User } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      robloxUsername?: string;
      password?: string;
      region?: RegionCode;
      verificationCode?: string;
      verifyMethod?: "bio" | "quick";
      hasPrivateServer?: boolean;
    };

    const robloxUsername = body.robloxUsername?.trim() || "";
    const password = body.password || "";
    const region: RegionCode = body.region || "EU-East";
    const verifyMethod = body.verifyMethod || "bio";
    const verificationCode = body.verificationCode?.trim() || "";

    if (robloxUsername.length < 3 || !/^[a-zA-Z0-9_]+$/.test(robloxUsername)) {
      return NextResponse.json(
        { error: "Некорректный никнейм Roblox." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Пароль должен содержать минимум 6 символов." },
        { status: 400 }
      );
    }

    const db = await readDb();
    const existing = db.users.find(
      (u) => u.robloxUsername.toLowerCase() === robloxUsername.toLowerCase()
    );
    if (existing) {
      return NextResponse.json(
        { error: "Этот аккаунт Roblox уже зарегистрирован в BloxRank. Войдите в систему." },
        { status: 409 }
      );
    }

    const profile = await lookupRobloxUserByUsername(robloxUsername);
    if (!profile) {
      return NextResponse.json(
        { error: "Аккаунт Roblox не найден." },
        { status: 404 }
      );
    }

    let verifiedViaBio = false;
    if (verifyMethod === "bio") {
      if (!verificationCode) {
        return NextResponse.json(
          { error: "Отсутствует код верификации." },
          { status: 400 }
        );
      }
      const check = await checkRobloxBioContainsCode(profile.id, verificationCode);
      if (check.unreachable) {
        return NextResponse.json(
          {
            error:
              "Не удалось связаться с API Roblox для проверки описания. Используйте быструю демо-верификацию для локального теста.",
          },
          { status: 503 }
        );
      }
      if (!check.verified) {
        return NextResponse.json(
          {
            error: `Код "${verificationCode}" не найден в описании (About) вашего профиля Roblox. Добавьте его и повторите попытку.`,
          },
          { status: 400 }
        );
      }
      verifiedViaBio = true;
    }

    const newUser: User = {
      id: crypto.randomUUID(),
      robloxId: profile.id,
      robloxUsername: profile.name,
      robloxDisplayName: profile.displayName,
      avatarUrl: profile.avatarUrl || buildDefaultAvatar(profile.name),
      verifiedViaBio,
      hasPrivateServer: Boolean(body.hasPrivateServer),
      passwordHash: hashPassword(password),
      brRating: 1000,
      wins: 0,
      losses: 0,
      kills: 0,
      deaths: 0,
      winStreak: 0,
      region,
      createdAt: new Date().toISOString(),
    };

    await mutateDb((draft) => {
      draft.users.push(newUser);
    });

    await setSessionCookie(newUser.id);

    return NextResponse.json({ user: toPublicUser(newUser) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Ошибка при регистрации." }, { status: 500 });
  }
}

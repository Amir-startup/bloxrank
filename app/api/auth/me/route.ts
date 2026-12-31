import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, hashPassword } from "@/lib/auth";
import { mutateDb, readDb, toPublicUser } from "@/lib/db";
import { lookupRobloxUserByUsername } from "@/lib/roblox";
import { RegionCode } from "@/lib/types";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null, history: [] });
  }
  const db = await readDb();
  const history = db.history
    .filter((h) => h.userId === user.id)
    .sort((a, b) => new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime())
    .slice(0, 20);

  return NextResponse.json({ user, history });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Требуется авторизация." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      hasPrivateServer?: boolean;
      region?: RegionCode;
      bio?: string;
      mainRole?: string;
      newPassword?: string;
      syncRoblox?: boolean;
    };

    let updated = user;

    if (body.newPassword !== undefined && body.newPassword.length > 0 && body.newPassword.length < 6) {
      return NextResponse.json(
        { error: "Новый пароль должен быть минимум 6 символов." },
        { status: 400 }
      );
    }

    let syncedProfile: Awaited<ReturnType<typeof lookupRobloxUserByUsername>> = null;
    if (body.syncRoblox) {
      syncedProfile = await lookupRobloxUserByUsername(user.robloxUsername);
    }

    await mutateDb((db) => {
      const target = db.users.find((u) => u.id === user.id);
      if (!target) return;

      if (typeof body.hasPrivateServer === "boolean") {
        target.hasPrivateServer = body.hasPrivateServer;
      }
      if (body.region) {
        target.region = body.region;
      }
      if (typeof body.bio === "string") {
        target.bio = body.bio.trim().slice(0, 160);
      }
      if (typeof body.mainRole === "string") {
        target.mainRole = body.mainRole.trim().slice(0, 40);
      }
      if (body.newPassword && body.newPassword.length >= 6) {
        target.passwordHash = hashPassword(body.newPassword);
      }
      if (syncedProfile) {
        target.robloxUsername = syncedProfile.name;
        target.robloxDisplayName = syncedProfile.displayName;
        target.avatarUrl = syncedProfile.avatarUrl;
      }

      updated = toPublicUser(target);
    });

    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: "Не удалось обновить профиль." }, { status: 500 });
  }
}

import { buildDefaultAvatar } from "./db";

export interface RobloxProfileResult {
  id: number;
  name: string;
  displayName: string;
  description: string;
  avatarUrl: string;
  source: "roblox_api" | "offline_fallback";
}

export async function lookupRobloxUserByUsername(
  username: string
): Promise<RobloxProfileResult | null> {
  const clean = username.trim();
  if (!clean) return null;

  try {
    const res = await fetch("https://users.roblox.com/v1/usernames/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        usernames: [clean],
        excludeBannedUsers: true,
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (res.ok) {
      const json = (await res.json()) as {
        data?: { id: number; name: string; displayName: string }[];
      };
      const found = json.data?.[0];
      if (!found) {
        return null;
      }

      const [detailsRes, thumbRes] = await Promise.all([
        fetch(`https://users.roblox.com/v1/users/${found.id}`, {
          signal: AbortSignal.timeout(5000),
        }),
        fetch(
          `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${found.id}&size=150x150&format=Png&isCircular=false`,
          { signal: AbortSignal.timeout(5000) }
        ),
      ]);

      let description = "";
      if (detailsRes.ok) {
        const details = (await detailsRes.json()) as { description?: string };
        description = details.description || "";
      }

      let avatarUrl = buildDefaultAvatar(found.name);
      if (thumbRes.ok) {
        const thumb = (await thumbRes.json()) as {
          data?: { imageUrl?: string }[];
        };
        if (thumb.data?.[0]?.imageUrl) {
          avatarUrl = thumb.data[0].imageUrl;
        }
      }

      return {
        id: found.id,
        name: found.name,
        displayName: found.displayName || found.name,
        description,
        avatarUrl,
        source: "roblox_api",
      };
    }
  } catch {
    // Network unreachable or Roblox API rate-limited: fall back gracefully
  }

  // Deterministic offline fallback so local/sandbox testing still works
  let hash = 10000000;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) % 900000000;
  }
  return {
    id: Math.abs(hash) + 1000000,
    name: clean,
    displayName: clean,
    description: "",
    avatarUrl: buildDefaultAvatar(clean),
    source: "offline_fallback",
  };
}

export async function checkRobloxBioContainsCode(
  robloxId: number,
  code: string
): Promise<{ verified: boolean; unreachable?: boolean }> {
  try {
    const res = await fetch(`https://users.roblox.com/v1/users/${robloxId}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      return { verified: false, unreachable: true };
    }
    const details = (await res.json()) as { description?: string };
    const desc = details.description || "";
    return { verified: desc.includes(code) };
  } catch {
    return { verified: false, unreachable: true };
  }
}

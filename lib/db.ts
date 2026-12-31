import fs from "fs/promises";
import path from "path";
import { MatchHistoryEntry, MatchRoom, PublicUser, QueueEntry, User } from "./types";

interface DatabaseSchema {
  users: User[];
  matches: MatchRoom[];
  history: MatchHistoryEntry[];
  queue: QueueEntry[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "bloxrank-db.json");

export function buildDefaultAvatar(seed: string): string {
  const colors = ["#06b6d4", "#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#f43f5e"];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const color = colors[Math.abs(hash) % colors.length];
  const initial = (seed[0] || "B").toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="#111827"/><circle cx="64" cy="64" r="52" fill="${color}" fill-opacity="0.2" stroke="${color}" stroke-width="3"/><text x="64" y="76" font-family="Arial,sans-serif" font-size="48" font-weight="bold" fill="${color}" text-anchor="middle">${initial}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

let writeQueue: Promise<void> = Promise.resolve();

async function ensureDb(): Promise<DatabaseSchema> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    // Filter out any legacy seeded demo accounts
    const realUsers = (parsed.users || [])
      .filter((u) => !u.id.startsWith("seed-"))
      .map((u) => ({
        ...u,
        hasPrivateServer: Boolean(u.hasPrivateServer),
      }));

    return {
      users: realUsers,
      matches: parsed.matches || [],
      history: parsed.history || [],
      queue: parsed.queue || [],
    };
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const initial: DatabaseSchema = {
      users: [],
      matches: [],
      history: [],
      queue: [],
    };
    await fs.writeFile(DB_PATH, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
}

export async function readDb(): Promise<DatabaseSchema> {
  return ensureDb();
}

export async function mutateDb<T>(fn: (db: DatabaseSchema) => T | Promise<T>): Promise<T> {
  let result!: T;
  writeQueue = writeQueue.then(async () => {
    const db = await ensureDb();
    result = await fn(db);
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  });
  await writeQueue;
  return result;
}

export function toPublicUser(user: User): PublicUser {
  const { passwordHash: _ignored, ...rest } = user;
  void _ignored;
  return rest;
}

export type QueueMode = "5v5_ranked" | "2v2_wingman" | "5v5_casual";

export type RegionCode = "EU-West" | "EU-East" | "NA-East" | "NA-West" | "Asia";

export interface User {
  id: string;
  robloxId: number;
  robloxUsername: string;
  robloxDisplayName: string;
  avatarUrl: string;
  verifiedViaBio: boolean;
  hasPrivateServer: boolean;
  bio?: string;
  mainRole?: string;
  passwordHash: string;
  brRating: number;
  wins: number;
  losses: number;
  kills: number;
  deaths: number;
  winStreak: number;
  region: RegionCode;
  createdAt: string;
}

export type PublicUser = Omit<User, "passwordHash">;

export interface TierInfo {
  level: number;
  name: string;
  minBr: number;
  maxBr: number;
  color: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
}

export interface MapInfo {
  id: string;
  name: string;
  code: string;
  environment: string;
  accent: string;
}

export interface MatchPlayer {
  id: string;
  robloxId: number;
  username: string;
  displayName: string;
  avatarUrl: string;
  brRating: number;
  isCaptain: boolean;
  isHost?: boolean;
  hasPrivateServer: boolean;
  isBot: boolean;
  kills?: number;
  deaths?: number;
  assists?: number;
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
  isSystem?: boolean;
}

export type MatchPhase = "veto" | "ready" | "finished";

export interface MatchRoom {
  id: string;
  mode: QueueMode;
  region: RegionCode;
  phase: MatchPhase;
  teamAlpha: MatchPlayer[];
  teamBravo: MatchPlayer[];
  availableMaps: string[];
  bannedMaps: { mapId: string; bannedBy: "alpha" | "bravo" }[];
  selectedMap: string | null;
  vetoTurn: "alpha" | "bravo";
  serverCode: string;
  robloxPlaceId: string;
  hostPlayerId: string | null;
  hostReason: "private_server_highest_br" | "fallback_highest_br";
  winner: "alpha" | "bravo" | null;
  scoreAlpha: number;
  scoreBravo: number;
  brDelta: number;
  chat: ChatMessage[];
  createdAt: string;
  finishedAt?: string;
}

export interface QueueEntry {
  userId: string;
  robloxId: number;
  username: string;
  avatarUrl: string;
  brRating: number;
  hasPrivateServer: boolean;
  mode: QueueMode;
  region: RegionCode;
  joinedAt: string;
  matchId?: string;
}

export interface MatchHistoryEntry {
  matchId: string;
  userId: string;
  mode: QueueMode;
  mapName: string;
  won: boolean;
  scoreAlpha: number;
  scoreBravo: number;
  userTeam: "alpha" | "bravo";
  brDelta: number;
  brAfter: number;
  kills: number;
  deaths: number;
  playedAt: string;
}

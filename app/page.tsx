"use client";

import { useEffect, useState } from "react";
import { AuthModal } from "@/components/AuthModal";
import { BloxRankLogo, CrosshairIcon, TrophyIcon, UserIcon } from "@/components/Icons";
import { LeaderboardView } from "@/components/LeaderboardView";
import { MatchmakingHub } from "@/components/MatchmakingHub";
import { MatchRoomView } from "@/components/MatchRoom";
import { ProfileView } from "@/components/ProfileView";
import { TierBadge } from "@/components/TierBadge";
import { MatchHistoryEntry, MatchRoom, PublicUser } from "@/lib/types";

type ActiveTab = "play" | "leaderboard" | "profile";

export default function HomePage() {
  const [tab, setTab] = useState<ActiveTab>("play");
  const [user, setUser] = useState<PublicUser | null>(null);
  const [history, setHistory] = useState<MatchHistoryEntry[]>([]);
  const [activeMatch, setActiveMatch] = useState<MatchRoom | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<"login" | "register">("register");
  const [loadingSession, setLoadingSession] = useState(true);

  async function refreshSession() {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      setUser(data.user || null);
      setHistory(data.history || []);
    } finally {
      setLoadingSession(false);
    }
  }

  useEffect(() => {
    refreshSession();
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setHistory([]);
    setActiveMatch(null);
    setTab("play");
  }

  function openAuth(defaultTab: "login" | "register") {
    setAuthTab(defaultTab);
    setAuthModalOpen(true);
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#090C12]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-8">
            <button
              onClick={() => {
                setActiveMatch(null);
                setTab("play");
              }}
              className="flex items-center gap-2.5 text-left"
            >
              <BloxRankLogo className="h-9 w-9 shrink-0" />
              <div>
                <div className="text-base font-black tracking-tight text-white leading-none">
                  BLOX<span className="text-cyan-400">RANK</span>
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 mt-0.5">
                  BloxStrike Arena
                </div>
              </div>
            </button>

            <nav className="hidden md:flex items-center gap-1">
              <button
                onClick={() => {
                  setActiveMatch(null);
                  setTab("play");
                }}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  tab === "play" && !activeMatch
                    ? "bg-slate-800/90 text-cyan-300 border border-slate-700/80"
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-white border border-transparent"
                }`}
              >
                <CrosshairIcon className="w-4 h-4" />
                Играть
              </button>
              <button
                onClick={() => {
                  setActiveMatch(null);
                  setTab("leaderboard");
                }}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  tab === "leaderboard" && !activeMatch
                    ? "bg-slate-800/90 text-cyan-300 border border-slate-700/80"
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-white border border-transparent"
                }`}
              >
                <TrophyIcon className="w-4 h-4" />
                Лидерборд
              </button>
              {user && (
                <button
                  onClick={() => {
                    setActiveMatch(null);
                    setTab("profile");
                  }}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                    tab === "profile" && !activeMatch
                      ? "bg-slate-800/90 text-cyan-300 border border-slate-700/80"
                      : "text-slate-400 hover:bg-slate-800/50 hover:text-white border border-transparent"
                  }`}
                >
                  <UserIcon className="w-4 h-4" />
                  Профиль
                </button>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {loadingSession ? (
              <div className="h-9 w-28 animate-pulse rounded-xl bg-slate-800" />
            ) : user ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setActiveMatch(null);
                    setTab("profile");
                  }}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-[#111827] px-3 py-1.5 hover:border-slate-700"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={user.avatarUrl}
                    alt={user.robloxUsername}
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                  <div className="hidden sm:block text-left">
                    <div className="text-xs font-bold text-white leading-tight">
                      {user.robloxUsername}
                    </div>
                    <div className="text-[10px] font-mono text-cyan-300">{user.brRating} ELO</div>
                  </div>
                  <TierBadge br={user.brRating} size="sm" />
                </button>
                <button
                  onClick={handleLogout}
                  className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Выйти
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openAuth("login")}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
                >
                  Войти
                </button>
                <button
                  onClick={() => openAuth("register")}
                  className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-black text-slate-950 hover:bg-cyan-400"
                >
                  Регистрация Roblox
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {activeMatch ? (
          <MatchRoomView
            match={activeMatch}
            currentUser={user}
            onMatchUpdated={(updatedMatch, updatedUser) => {
              setActiveMatch(updatedMatch);
              if (updatedUser) {
                setUser(updatedUser);
                refreshSession();
              }
            }}
            onExitRoom={() => {
              setActiveMatch(null);
              refreshSession();
            }}
          />
        ) : tab === "play" ? (
          <MatchmakingHub
            user={user}
            onRequireAuth={() => openAuth("register")}
            onMatchCreated={(m) => setActiveMatch(m)}
          />
        ) : tab === "leaderboard" ? (
          <LeaderboardView currentUserId={user?.id} />
        ) : user ? (
          <ProfileView
            user={user}
            history={history}
            onUserUpdated={(updated) => setUser(updated)}
          />
        ) : null}
      </main>

      <footer className="border-t border-slate-800/70 py-4 text-center text-xs text-slate-500">
        BloxRank — Независимая соревновательная платформа для BloxStrike (Roblox). Не аффилировано
        с Roblox Corporation.
      </footer>

      <AuthModal
        isOpen={authModalOpen}
        initialTab={authTab}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(loggedUser) => {
          setUser(loggedUser);
          refreshSession();
        }}
      />
    </div>
  );
}

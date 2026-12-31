"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AuthModal } from "@/components/AuthModal";
import { CinematicBackground } from "@/components/CinematicBackground";
import { BloxRankLogo, CrosshairIcon, TrophyIcon, UserIcon } from "@/components/Icons";
import { IntroSequence } from "@/components/IntroSequence";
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
  const [isSearching, setIsSearching] = useState(false);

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

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode; requireUser?: boolean }[] =
    [
      { id: "play", label: "Играть", icon: <CrosshairIcon className="w-4 h-4" /> },
      { id: "leaderboard", label: "Лидерборд", icon: <TrophyIcon className="w-4 h-4" /> },
      {
        id: "profile",
        label: "Профиль",
        icon: <UserIcon className="w-4 h-4" />,
        requireUser: true,
      },
    ];

  return (
    <div className="relative min-h-screen flex overflow-x-hidden">
      <CinematicBackground searching={isSearching} />
      <IntroSequence />

      {/* LEFT SIDEBAR NAVIGATION (Desktop) */}
      <motion.aside
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="hidden md:flex fixed inset-y-0 left-0 z-40 w-60 flex-col justify-between border-r border-white/10 bg-[#08060D]/90 px-4 py-5 backdrop-blur-md"
      >
        <div className="space-y-8">
          {/* Logo */}
          <button
            onClick={() => {
              setActiveMatch(null);
              setTab("play");
            }}
            className="flex items-center gap-3 px-2 text-left"
          >
            <BloxRankLogo className="h-9 w-9 shrink-0" />
            <div>
              <div className="text-base font-black tracking-tight text-[#F5F3FF] leading-none">
                BLOX
                <span className="bg-gradient-to-r from-[#C084FC] to-[#F43F5E] bg-clip-text text-transparent">
                  RANK
                </span>
              </div>
              <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-[#9B8FB5]">
                BloxStrike Arena
              </div>
            </div>
          </button>

          {/* Vertical Navigation Links (as requested on the left side) */}
          <nav className="flex flex-col gap-1.5" aria-label="Основная навигация">
            {navItems
              .filter((item) => !item.requireUser || Boolean(user))
              .map((item) => {
                const isActive = tab === item.id && !activeMatch;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveMatch(null);
                      setTab(item.id);
                    }}
                    className={`relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                      isActive
                        ? "text-[#F5F3FF]"
                        : "text-[#9B8FB5] hover:bg-white/[0.04] hover:text-[#F5F3FF]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="sidebar-active-pill"
                        transition={{ type: "spring", stiffness: 240, damping: 24 }}
                        className="absolute inset-0 rounded-xl border border-[#A855F7]/45 bg-gradient-to-r from-[#A855F7]/20 to-[#F43F5E]/15"
                      />
                    )}
                    {isActive && (
                      <motion.span
                        layoutId="sidebar-active-bar"
                        transition={{ type: "spring", stiffness: 240, damping: 24 }}
                        className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-[#C084FC] to-[#F43F5E]"
                      />
                    )}
                    <span
                      className={`relative z-10 ${
                        isActive ? "text-[#FB7185]" : "text-current"
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
          </nav>
        </div>

        {/* Bottom Sidebar Info */}
        <div className="space-y-3 border-t border-white/10 pt-4 px-2">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            BloxGuard Anti-Cheat
          </div>
          <div className="text-[11px] leading-relaxed text-[#9B8FB5]/70">
            BloxRank — платформа для BloxStrike (Roblox).
          </div>
        </div>
      </motion.aside>

      {/* RIGHT CONTENT SHELL */}
      <div className="relative z-10 flex min-h-screen flex-1 flex-col md:pl-60">
        {/* Top Bar (Mobile Logo + Profile/Auth Actions) */}
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="sticky top-0 z-30 border-b border-white/10 bg-[#08060D]/80 backdrop-blur-md"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
            {/* Mobile Logo / Desktop Section Title */}
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => {
                  setActiveMatch(null);
                  setTab("play");
                }}
                className="flex md:hidden items-center gap-2 text-left"
              >
                <BloxRankLogo className="h-8 w-8 shrink-0" />
                <span className="text-sm font-black tracking-tight text-[#F5F3FF]">
                  BLOX
                  <span className="bg-gradient-to-r from-[#C084FC] to-[#F43F5E] bg-clip-text text-transparent">
                    RANK
                  </span>
                </span>
              </button>
              <div className="hidden md:block text-xs font-bold uppercase tracking-widest text-[#9B8FB5]">
                {activeMatch
                  ? `Матч • ${activeMatch.id}`
                  : tab === "play"
                  ? "Матчмейкинг"
                  : tab === "leaderboard"
                  ? "Таблица лидеров"
                  : "Профиль игрока"}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {loadingSession ? (
                <div className="h-9 w-28 animate-pulse rounded-xl bg-white/10" />
              ) : user ? (
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => {
                      setActiveMatch(null);
                      setTab("profile");
                    }}
                    className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#110D1B]/90 px-3 py-1.5 transition hover:border-[#A855F7]/50"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={user.avatarUrl}
                      alt={user.robloxUsername}
                      className="h-7 w-7 rounded-lg object-cover"
                    />
                    <div className="hidden sm:block text-left">
                      <div className="text-xs font-bold text-[#F5F3FF] leading-tight">
                        {user.robloxUsername}
                      </div>
                      <div className="text-[10px] font-mono text-[#FB7185]">
                        {user.brRating} ELO
                      </div>
                    </div>
                    <TierBadge br={user.brRating} size="sm" />
                  </button>
                  <button
                    onClick={handleLogout}
                    className="rounded-xl border border-white/10 bg-[#110D1B]/90 px-3 py-2 text-xs font-semibold text-[#9B8FB5] transition hover:text-[#F5F3FF]"
                  >
                    Выйти
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openAuth("login")}
                    className="rounded-xl border border-white/15 bg-[#110D1B]/80 px-3.5 py-2 text-xs font-bold text-[#F5F3FF] transition hover:border-white/30"
                  >
                    Войти
                  </button>
                  <button
                    onClick={() => openAuth("register")}
                    className="rounded-xl bg-gradient-to-r from-[#9333EA] to-[#F43F5E] px-3.5 sm:px-4 py-2 text-xs font-black text-white shadow-[0_6px_20px_-6px_rgba(244,63,94,0.5)] transition hover:brightness-110"
                  >
                    Регистрация
                  </button>
                </div>
              )}
            </div>
          </div>
        </motion.header>

        {/* Main Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 md:pb-8 sm:px-6">
          <AnimatePresence mode="wait">
            {activeMatch ? (
              <motion.div
                key={`match-${activeMatch.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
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
              </motion.div>
            ) : tab === "play" ? (
              <motion.div
                key="tab-play"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <MatchmakingHub
                  user={user}
                  onRequireAuth={() => openAuth("register")}
                  onMatchCreated={(m) => setActiveMatch(m)}
                  onSearchingChange={setIsSearching}
                />
              </motion.div>
            ) : tab === "leaderboard" ? (
              <motion.div
                key="tab-leaderboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <LeaderboardView currentUserId={user?.id} />
              </motion.div>
            ) : user ? (
              <motion.div
                key="tab-profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProfileView
                  user={user}
                  history={history}
                  onUserUpdated={(updated) => setUser(updated)}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex md:hidden items-center justify-around border-t border-white/10 bg-[#08060D]/95 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-md">
        {navItems.map((item) => {
          const isActive = tab === item.id && !activeMatch;
          const handlePress = () => {
            if (item.requireUser && !user) {
              openAuth("register");
              return;
            }
            setActiveMatch(null);
            setTab(item.id);
          };
          return (
            <button
              key={item.id}
              type="button"
              onClick={handlePress}
              className={`relative flex flex-col items-center gap-1 rounded-xl px-4 py-1.5 text-[11px] font-bold transition-colors ${
                isActive ? "text-[#FB7185]" : "text-[#9B8FB5]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-nav-pill"
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#A855F7]/20 to-[#F43F5E]/20 border border-[#F43F5E]/40"
                />
              )}
              <span className="relative z-10">{item.icon}</span>
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </nav>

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

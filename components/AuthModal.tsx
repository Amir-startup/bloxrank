"use client";

import { useState } from "react";
import { REGIONS } from "@/lib/constants";
import { PublicUser, RegionCode } from "@/lib/types";
import { BloxRankLogo, CloseIcon } from "./Icons";

interface LookedUpProfile {
  id: number;
  name: string;
  displayName: string;
  description: string;
  avatarUrl: string;
  source: "roblox_api" | "offline_fallback";
}

interface AuthModalProps {
  isOpen: boolean;
  initialTab?: "login" | "register";
  onClose: () => void;
  onSuccess: (user: PublicUser) => void;
}

export function AuthModal({
  isOpen,
  initialTab = "register",
  onClose,
  onSuccess,
}: AuthModalProps) {
  const [tab, setTab] = useState<"login" | "register">(initialTab);
  const [robloxUsername, setRobloxUsername] = useState("");
  const [password, setPassword] = useState("");
  const [region, setRegion] = useState<RegionCode>("EU-East");
  const [hasPrivateServer, setHasPrivateServer] = useState(false);
  const [profile, setProfile] = useState<LookedUpProfile | null>(null);
  const [verificationCode, setVerificationCode] = useState("");
  const [verifyMethod, setVerifyMethod] = useState<"bio" | "quick">("quick");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/roblox/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: robloxUsername }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Не удалось найти аккаунт Roblox.");
        return;
      }
      setProfile(data.profile);
      setVerificationCode(data.verificationCode);
      if (data.profile.source === "offline_fallback") {
        setVerifyMethod("quick");
      }
    } catch {
      setError("Ошибка сети при обращении к серверу.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          robloxUsername: profile?.name || robloxUsername,
          password,
          region,
          verificationCode,
          verifyMethod,
          hasPrivateServer,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка регистрации.");
        return;
      }
      onSuccess(data.user);
      onClose();
    } catch {
      setError("Ошибка сети при регистрации.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ robloxUsername, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Неверный логин или пароль.");
        return;
      }
      onSuccess(data.user);
      onClose();
    } catch {
      setError("Ошибка сети при входе.");
    } finally {
      setLoading(false);
    }
  }

  function copyCode() {
    navigator.clipboard.writeText(verificationCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-smooth-in">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#110D1B] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <BloxRankLogo className="h-7 w-7" />
            <span className="font-bold text-white">BloxRank • Roblox ID</span>
          </div>
          <button
            onClick={onClose}
            aria-label="Закрыть"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 border-b border-white/10 bg-[#08060D] p-1">
          <button
            type="button"
            onClick={() => {
              setTab("register");
              setError("");
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              tab === "register"
                ? "bg-gradient-to-r from-[#A855F7]/25 to-[#F43F5E]/20 text-[#F5F3FF] border border-[#A855F7]/40"
                : "text-[#9B8FB5] hover:text-white"
            }`}
          >
            Регистрация (Roblox)
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("login");
              setError("");
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              tab === "login"
                ? "bg-gradient-to-r from-[#A855F7]/25 to-[#F43F5E]/20 text-[#F5F3FF] border border-[#A855F7]/40"
                : "text-[#9B8FB5] hover:text-white"
            }`}
          >
            Вход в аккаунт
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
              {error}
            </div>
          )}

          {tab === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Никнейм в Roblox
                </label>
                <input
                  type="text"
                  required
                  value={robloxUsername}
                  onChange={(e) => setRobloxUsername(e.target.value)}
                  placeholder="Например: Builderman"
                  className="w-full rounded-xl border border-slate-700 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Пароль BloxRank
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-700 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <label className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-[#0D131F] px-3 py-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasPrivateServer}
                  onChange={(e) => setHasPrivateServer(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-cyan-500"
                />
                <span className="text-xs text-slate-300">
                  У меня есть <strong className="text-white">приватный сервер (приватка)</strong>{" "}
                  в BloxStrike — могу быть хостом
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-[#9333EA] to-[#F43F5E] py-2.5 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-50"
              >
                {loading ? "Вход..." : "Войти в BloxRank"}
              </button>
            </form>
          ) : !profile ? (
            <form onSubmit={handleLookup} className="space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Для игры в рейтинговом матчмейкинге BloxStrike привяжите свой аккаунт Roblox. Мы
                подтянем ваш аватар и ID.
              </p>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Ваш никнейм в Roblox
                </label>
                <input
                  type="text"
                  required
                  value={robloxUsername}
                  onChange={(e) => setRobloxUsername(e.target.value)}
                  placeholder="Введите никнейм Roblox (3–20 символов)"
                  className="w-full rounded-xl border border-slate-700 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <label className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-[#0D131F] px-3 py-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasPrivateServer}
                  onChange={(e) => setHasPrivateServer(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-cyan-500"
                />
                <span className="text-xs text-slate-300">
                  У меня есть <strong className="text-white">приватный сервер (приватка)</strong>{" "}
                  в BloxStrike — могу быть хостом
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-[#9333EA] to-[#F43F5E] py-2.5 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-50"
              >
                {loading ? "Поиск в Roblox..." : "Найти профиль Roblox"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-slate-700/80 bg-[#0B0F17] p-3">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={profile.avatarUrl}
                    alt={profile.name}
                    className="h-12 w-12 rounded-xl border border-cyan-500/30 bg-slate-800 object-cover"
                  />
                  <div>
                    <div className="text-sm font-bold text-white">{profile.name}</div>
                    <div className="text-xs text-slate-400">Roblox ID: {profile.id}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfile(null);
                    setError("");
                  }}
                  className="text-xs text-cyan-400 hover:underline"
                >
                  Сменить
                </button>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0D131F] p-3 space-y-2.5">
                <div className="text-xs font-semibold text-slate-300">
                  Способ подтверждения аккаунта
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setVerifyMethod("quick")}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition ${
                      verifyMethod === "quick"
                        ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-300"
                        : "border-slate-700 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Привязка по нику
                  </button>
                  <button
                    type="button"
                    onClick={() => setVerifyMethod("bio")}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition ${
                      verifyMethod === "bio"
                        ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-300"
                        : "border-slate-700 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Через Bio Roblox
                  </button>
                </div>

                {verifyMethod === "bio" ? (
                  <div className="space-y-2 pt-1">
                    <p className="text-[11px] text-slate-400">
                      Вставьте этот код в раздел <strong>About (Описание)</strong> вашего профиля
                      Roblox, чтобы подтвердить владение:
                    </p>
                    <div className="flex items-center justify-between rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2">
                      <code className="font-mono text-xs font-bold text-cyan-300">
                        {verificationCode}
                      </code>
                      <button
                        type="button"
                        onClick={copyCode}
                        className="text-xs font-semibold text-slate-300 hover:text-cyan-300"
                      >
                        {copied ? "Скопировано!" : "Копировать"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    Мгновенная привязка для быстрого старта и тестирования матчмейкинга.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Пароль (мин. 6 симв.)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full rounded-xl border border-slate-700 bg-[#0B0F17] px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">Регион</label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value as RegionCode)}
                    className="w-full rounded-xl border border-slate-700 bg-[#0B0F17] px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
                  >
                    {REGIONS.map((r) => (
                      <option key={r.code} value={r.code}>
                        {r.code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-[#0D131F] px-3 py-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasPrivateServer}
                  onChange={(e) => setHasPrivateServer(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-900 accent-cyan-500"
                />
                <span className="text-xs text-slate-300">
                  У меня есть <strong className="text-white">приватный сервер (приватка)</strong>{" "}
                  в BloxStrike — могу быть хостом
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-[#9333EA] to-[#F43F5E] py-2.5 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-50"
              >
                {loading ? "Создание аккаунта..." : "Завершить регистрацию (1000 ELO)"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

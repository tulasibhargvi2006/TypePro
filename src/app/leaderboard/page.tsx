"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Award, Crown, Edit3, Flame, Medal, Sparkles, Trophy, Zap } from "lucide-react";
import { useTypePro } from "@/context/TypeProContext";
import { SAMPLE_LEADERBOARD } from "@/data/leaderboard";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { LeaderboardEntry } from "@/types/typepro";

type TabKey = "daily" | "weekly" | "alltime";

interface RpcLeaderboardRow {
  user_id: string;
  display_name: string;
  avatar: string;
  wpm: number;
  accuracy: number;
  level: number;
  streak: number;
}

export default function LeaderboardPage() {
  const { profile, user, setPlayerName, hydrated } = useTypePro();
  const [tab, setTab] = useState<TabKey>("daily");
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [cloudEntries, setCloudEntries] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    let active = true;
    const loadCloudLeaderboard = async () => {
      const { data, error } = await supabase.rpc("get_leaderboard", { period_type: tab });
      if (!active || error || !Array.isArray(data)) return;
      const mapped: LeaderboardEntry[] = (data as RpcLeaderboardRow[]).map((row) => ({
        id: row.user_id,
        name: row.display_name || "Player",
        avatar: row.avatar || "🎧",
        avatarBg: "#E9DDFF",
        wpm: row.wpm,
        accuracy: row.accuracy,
        level: row.level,
        streak: row.streak,
        isUser: user?.id === row.user_id,
      }));
      setCloudEntries(mapped);
    };
    loadCloudLeaderboard();

    return () => {
      active = false;
    };
  }, [tab, user?.id]);

  const entries = useMemo(() => {
    const base = [...cloudEntries];
    const hasCloudUser = base.some((e) => e.isUser);

    if (hydrated && profile.bestWpm > 0 && !hasCloudUser) {
      base.push({
        id: user?.id ?? "user-self",
        name: profile.playerName || "You",
        avatar: user?.avatar || "🎧",
        avatarBg: "#E9DDFF",
        wpm: profile.bestWpm,
        accuracy: profile.bestAccuracy,
        level: profile.level,
        streak: profile.streak,
        isUser: true,
      });
    }

    // Pad with sample players when fewer than 10 real database entries exist yet
    for (const sample of SAMPLE_LEADERBOARD[tab]) {
      if (base.length >= 10) break;
      if (!base.some((e) => e.id === sample.id)) {
        base.push(sample);
      }
    }

    return base.sort((a, b) => b.wpm - a.wpm || b.accuracy - a.accuracy).slice(0, 10);
  }, [cloudEntries, hydrated, profile.bestAccuracy, profile.bestWpm, profile.level, profile.playerName, profile.streak, tab, user?.avatar, user?.id]);

  const topThree = entries.slice(0, 3);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    setPlayerName(nameInput);
    setEditingName(false);
  };

  return (
    <div className="space-y-7">
      {/* Header + Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8B5CF6]">
            <Trophy className="w-3.5 h-3.5" />
            Global Top 10
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#211B45] dark:text-white">
            TypePro Leaderboard
          </h1>
          <p className="text-sm text-[#5B5380] dark:text-purple-200/80">
            Beat your personal best to climb into the top 10 pastel champions!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Edit Player Name */}
          {editingName ? (
            <form onSubmit={handleSaveName} className="flex items-center gap-1.5">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Your nickname"
                maxLength={18}
                autoFocus
                className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-[#231C48] border border-[#D8B4FE] text-[#211B45] dark:text-white outline-none"
              />
              <button type="submit" className="btn-gradient px-3 py-1.5 text-xs">
                Save
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setNameInput(profile.playerName);
                setEditingName(true);
              }}
              className="btn-soft px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5 text-[#8B5CF6]" />
              <span>Name: {profile.playerName}</span>
            </button>
          )}

          {/* Daily / Weekly / All-Time Tabs */}
          <div className="flex items-center gap-1 bg-white/85 dark:bg-[#1E183D]/90 p-1 rounded-full border border-[#EDE6FF] dark:border-[#342A66] shadow-sm">
            {(
              [
                { id: "daily", label: "Daily" },
                { id: "weekly", label: "Weekly" },
                { id: "alltime", label: "All-Time" },
              ] as { id: TabKey; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
                  tab === t.id
                    ? "bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-sm"
                    : "text-[#5B5380] dark:text-purple-200 hover:bg-[#F7F4FF] dark:hover:bg-[#2A2255]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Top 3 Gold / Silver / Bronze Podium Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {topThree.map((player, idx) => {
          const rank = idx + 1;
          const podiumStyles =
            rank === 1
              ? {
                  card: "bg-gradient-to-br from-[#FFFBEB] via-[#FEF3C7] to-[#FDE68A]/70 dark:from-amber-950/60 dark:to-amber-900/30 border-[#FBBF24]",
                  badge: "from-[#FBBF24] to-[#D97706]",
                  label: "1st Place • Gold",
                }
              : rank === 2
              ? {
                  card: "bg-gradient-to-br from-[#F8FAFC] via-[#F1F5F9] to-[#E2E8F0]/80 dark:from-slate-800/70 dark:to-slate-900/50 border-[#CBD5E1]",
                  badge: "from-[#94A3B8] to-[#64748B]",
                  label: "2nd Place • Silver",
                }
              : {
                  card: "bg-gradient-to-br from-[#FFF7ED] via-[#FFEDD5] to-[#FED7AA]/80 dark:from-orange-950/50 dark:to-orange-900/30 border-[#FDBA74]",
                  badge: "from-[#FB923C] to-[#C2410C]",
                  label: "3rd Place • Bronze",
                };

          return (
            <div
              key={player.id}
              className={`rounded-[28px] border-2 p-6 shadow-card flex flex-col items-center text-center gap-3 hover:-translate-y-1 transition-transform ${podiumStyles.card}`}
            >
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 dark:bg-[#1E183D]/90 text-xs font-bold text-[#211B45] dark:text-white shadow-sm">
                {rank === 1 ? <Crown className="w-3.5 h-3.5 text-[#F59E0B]" /> : <Medal className="w-3.5 h-3.5 text-[#8B5CF6]" />}
                <span>{podiumStyles.label}</span>
              </div>

              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-3xl border-4 border-white shadow-md"
                style={{ backgroundColor: player.avatarBg }}
              >
                {player.avatar}
              </div>

              <div>
                <h3 className="font-display text-lg font-bold text-[#211B45] dark:text-white">
                  {player.name} {player.isUser && "(You)"}
                </h3>
                <p className="text-xs font-semibold text-[#5B5380] dark:text-purple-200/80">
                  Level {player.level} • {player.streak}d Streak
                </p>
              </div>

              <div className="w-full grid grid-cols-2 gap-2 pt-1">
                <div className="rounded-2xl bg-white/80 dark:bg-[#1E183D]/80 py-2 px-3">
                  <p className="text-[11px] font-semibold text-[#6B6394] dark:text-purple-300">Speed</p>
                  <p className="font-display text-lg font-bold text-[#211B45] dark:text-white">
                    {player.wpm} WPM
                  </p>
                </div>
                <div className="rounded-2xl bg-white/80 dark:bg-[#1E183D]/80 py-2 px-3">
                  <p className="text-[11px] font-semibold text-[#6B6394] dark:text-purple-300">Accuracy</p>
                  <p className="font-display text-lg font-bold text-[#10B981]">
                    {player.accuracy}%
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Top 10 Ranked Table */}
      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EDE6FF] dark:border-[#342A66] flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#211B45] dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#8B5CF6]" />
            <span>Top 10 Typists</span>
          </h2>
          <Link href="/test" className="text-xs font-bold text-[#8B5CF6] hover:underline">
            Set a New Score →
          </Link>
        </div>

        <div className="divide-y divide-[#F1EBFF] dark:divide-[#2D2459]">
          {entries.map((player, idx) => {
            const rank = idx + 1;
            const rankBadge =
              rank === 1
                ? "bg-gradient-to-br from-[#FDE68A] to-[#F59E0B] text-white"
                : rank === 2
                ? "bg-gradient-to-br from-[#E2E8F0] to-[#94A3B8] text-white"
                : rank === 3
                ? "bg-gradient-to-br from-[#FED7AA] to-[#EA580C] text-white"
                : "bg-[#F7F4FF] dark:bg-[#282052] text-[#5B21B6] dark:text-purple-200";

            return (
              <div
                key={player.id}
                className={`px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 transition-colors ${
                  player.isUser
                    ? "bg-[#E9DDFF]/55 dark:bg-[#8B5CF6]/25"
                    : "hover:bg-[#FAF8FF] dark:hover:bg-[#251E49]"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-display text-sm font-bold shrink-0 shadow-sm ${rankBadge}`}
                  >
                    {rank}
                  </span>

                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 border-white shadow-sm shrink-0"
                    style={{ backgroundColor: player.avatarBg }}
                  >
                    {player.avatar}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-sm sm:text-base text-[#211B45] dark:text-white truncate">
                        {player.name}
                      </p>
                      {player.isUser && (
                        <span className="px-2 py-0.5 rounded-full bg-[#8B5CF6] text-white text-[10px] font-bold">
                          YOU
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[#6B6394] dark:text-purple-300">
                      <span className="inline-flex items-center gap-1">
                        <Award className="w-3 h-3 text-[#8B5CF6]" />
                        Lv.{player.level}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Flame className="w-3 h-3 text-[#FB7185]" />
                        {player.streak}d
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:gap-8 shrink-0">
                  <div className="text-right">
                    <p className="text-[11px] font-semibold text-[#6B6394] dark:text-purple-300">WPM</p>
                    <p className="font-display text-base sm:text-lg font-bold text-[#211B45] dark:text-white inline-flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-[#F59E0B]" />
                      {player.wpm}
                    </p>
                  </div>
                  <div className="text-right w-14">
                    <p className="text-[11px] font-semibold text-[#6B6394] dark:text-purple-300">Accuracy</p>
                    <p className="font-display text-base sm:text-lg font-bold text-[#10B981]">
                      {player.accuracy}%
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

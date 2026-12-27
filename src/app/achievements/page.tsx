"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Crown, Flame, Lock, Sparkles, Zap } from "lucide-react";
import { useTypePro } from "@/context/TypeProContext";
import { ACHIEVEMENTS, getAchievementProgress, getLevelInfo } from "@/data/achievements";
import { AchievementBadgeIcon } from "@/components/AchievementBadge";

export default function AchievementsPage() {
  const { profile, hydrated } = useTypePro();
  const levelInfo = getLevelInfo(profile.xp);

  const unlockedCount = hydrated
    ? ACHIEVEMENTS.filter((a) => getAchievementProgress(a, profile).unlocked).length
    : 0;

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8B5CF6]">
            <Sparkles className="w-3.5 h-3.5" />
            Badge Collection
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#211B45] dark:text-white">
            Your Achievements & Level
          </h1>
          <p className="text-sm text-[#5B5380] dark:text-purple-200/80">
            Unlock colorful badges, earn XP, and keep your daily typing streak alive!
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 dark:bg-[#231C48] border border-[#E9DDFF] dark:border-[#3D3175] text-sm font-bold text-[#5B21B6] dark:text-purple-100 shadow-sm">
          <span>{unlockedCount} / {ACHIEVEMENTS.length} Unlocked</span>
        </div>
      </div>

      {/* Top Row: Level Card + Streak Card (matching reference layout!) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Level Progress Card */}
        <div className="lg:col-span-8 rounded-[30px] p-6 sm:p-8 text-white shadow-soft relative overflow-hidden bg-gradient-to-br from-[#8B5CF6] via-[#6366F1] to-[#3B82F6]">
          <div className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/15 blur-xl" />
          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#FDE68A] to-[#F59E0B] border-4 border-white/80 flex items-center justify-center shadow-lg shrink-0">
              <Crown className="w-11 h-11 text-white" />
            </div>

            <div className="flex-1 w-full space-y-3 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-100">
                    Current Rank
                  </span>
                  <h2 className="font-display text-3xl font-bold">
                    Level {levelInfo.level} — {levelInfo.title}
                  </h2>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-sm font-bold self-center sm:self-auto">
                  <Zap className="w-4 h-4 fill-yellow-300 text-yellow-300" />
                  <span>{profile.xp} Total XP</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="h-3.5 w-full rounded-full bg-white/25 overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FDE68A] via-[#34D399] to-[#BDEBFF] transition-all duration-300"
                    style={{ width: `${Math.max(6, levelInfo.pct)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs font-semibold text-purple-100">
                  <span>{levelInfo.currentLevelXp} / {levelInfo.xpNeeded} XP to Level {levelInfo.level + 1}</span>
                  <span>{levelInfo.pct}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Streak Card */}
        <div className="lg:col-span-4 glass-card p-6 flex flex-col items-center justify-center text-center gap-3 border-2 border-[#FFDCF1] dark:border-[#5D3373]">
          <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#BE185D] dark:text-pink-300">
            <span>Your Streak</span>
            <Flame className="w-4 h-4 text-[#FB7185] fill-[#FB7185]" />
          </div>
          <div className="font-display text-5xl font-bold bg-gradient-to-r from-[#FB7185] to-[#F59E0B] bg-clip-text text-transparent">
            {profile.streak} {profile.streak === 1 ? "Day" : "Days"}
          </div>
          <p className="text-xs text-[#5B5380] dark:text-purple-200/80 max-w-[210px]">
            {profile.streak > 0
              ? "Keep going! Complete one test each day to grow your streak."
              : "Complete your first test today to ignite your streak!"}
          </p>
          <Link href="/test" className="btn-soft px-4 py-2 text-xs">
            Play Today&apos;s Test →
          </Link>
        </div>
      </div>

      {/* Achievement Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {ACHIEVEMENTS.map((ach) => {
          const { current, pct, unlocked } = getAchievementProgress(ach, profile);

          return (
            <div
              key={ach.id}
              className={`group glass-card p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1 ${
                unlocked
                  ? "border-2 border-[#E9DDFF] dark:border-[#5B45A8]"
                  : "opacity-85"
              }`}
            >
              <div className="flex flex-col items-center text-center gap-3 pt-1">
                <AchievementBadgeIcon
                  badgeType={ach.badgeType}
                  colorFrom={ach.colorFrom}
                  colorTo={ach.colorTo}
                  unlocked={unlocked}
                  size="md"
                />

                <div>
                  <h3 className="font-display text-lg font-bold text-[#211B45] dark:text-white">
                    {ach.title}
                  </h3>
                  <p className="text-xs font-bold text-[#8B5CF6]">{ach.subtitle}</p>
                </div>

                <p className="text-xs text-[#5B5380] dark:text-purple-200/80 leading-relaxed">
                  {ach.description}
                </p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#F1EBFF] dark:border-[#342A66]">
                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#6B6394] dark:text-purple-300">
                    <span>Progress</span>
                    <span>
                      {current} / {ach.targetValue}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#F1EBFF] dark:bg-[#14102B] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        background: unlocked
                          ? `linear-gradient(90deg, ${ach.colorFrom}, ${ach.colorTo})`
                          : "#CBD5E1",
                      }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#F59E0B]">+{ach.xpReward} XP</span>
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 text-[#10B981]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#94A3B8]">
                      <Lock className="w-3.5 h-3.5" />
                      Locked
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

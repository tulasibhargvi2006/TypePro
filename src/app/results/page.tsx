"use client";

import React from "react";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Home,
  Keyboard,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  XCircle,
} from "lucide-react";
import { useTypePro } from "@/context/TypeProContext";
import { ACHIEVEMENTS } from "@/data/achievements";
import { AchievementBadgeIcon } from "@/components/AchievementBadge";
import { MascotArtwork } from "@/components/MascotArtwork";
import { PastelConfetti } from "@/components/PastelConfetti";

function getPerformanceMessage(wpm: number, accuracy: number) {
  if (wpm >= 85 && accuracy >= 95) {
    return {
      title: "Typing Legend! 👑",
      subtitle: "You're a true typing champion with lightning-fast paws!",
    };
  }
  if (wpm >= 60) {
    return {
      title: "Speedy Superstar! ⚡",
      subtitle: "Awesome pace and sharp focus—you're soaring up the ranks!",
    };
  }
  if (wpm >= 40) {
    return {
      title: "Smooth & Steady! 🌟",
      subtitle: "Great rhythm! Keep practicing daily to unlock 60+ WPM.",
    };
  }
  return {
    title: "Nice Warm-Up! 🐾",
    subtitle: "Every keystroke builds muscle memory—try another round!",
  };
}

export default function ResultsPage() {
  const { latestRun, profile, hydrated } = useTypePro();

  if (!hydrated) {
    return (
      <div className="glass-card p-12 text-center text-sm text-[#6B6394]">
        Loading your results...
      </div>
    );
  }

  const activeResult = latestRun?.result ?? profile.history[0] ?? null;
  const newlyUnlockedIds = latestRun?.newlyUnlocked ?? [];

  if (!activeResult) {
    return (
      <div className="glass-card p-10 text-center space-y-5 max-w-xl mx-auto">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-[#E9DDFF] dark:bg-[#3A2E75] flex items-center justify-center">
          <Keyboard className="w-8 h-8 text-[#8B5CF6]" />
        </div>
        <h1 className="font-display text-3xl font-bold text-[#211B45] dark:text-white">
          No Completed Test Yet
        </h1>
        <p className="text-sm text-[#5B5380] dark:text-purple-200/80">
          Finish a typing test or race against RoboType to unlock your detailed score breakdown and celebration!
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/test" className="btn-gradient px-6 py-3 text-sm">
            Start Typing Test
          </Link>
          <Link href="/" className="btn-soft px-6 py-3 text-sm">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const msg = getPerformanceMessage(activeResult.wpm, activeResult.accuracy);
  const showConfetti =
    activeResult.isNewBest || newlyUnlockedIds.length > 0 || activeResult.wpm >= 40 || activeResult.wonRace;

  // Circular speed ring (max scale 120 WPM)
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const speedPct = Math.min(100, Math.max(8, Math.round((activeResult.wpm / 120) * 100)));
  const dashOffset = circumference - (speedPct / 100) * circumference;

  const unlockedDefs = ACHIEVEMENTS.filter((a) => newlyUnlockedIds.includes(a.id));

  return (
    <div className="space-y-6">
      <PastelConfetti active={Boolean(showConfetti)} />

      <section className="glass-card p-6 sm:p-10 relative overflow-hidden">
        <div className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 rounded-full bg-[#FFDCF1]/55 dark:bg-pink-500/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 w-72 h-72 rounded-full bg-[#BDEBFF]/55 dark:bg-sky-500/10 blur-2xl" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Trophy + Message + Metrics */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-[#FDE68A] to-[#F59E0B] flex items-center justify-center shadow-md shrink-0">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#211B45] dark:text-white">
                    {msg.title}
                  </h1>
                  {activeResult.isNewBest && (
                    <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] text-white text-xs font-bold shadow-sm">
                      New Personal Best!
                    </span>
                  )}
                </div>
                <p className="text-sm sm:text-base text-[#5B5380] dark:text-purple-200/85 mt-1">
                  {msg.subtitle}
                </p>
              </div>
            </div>

            {/* Circular Speed Ring + 4 Detail Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              {/* Circular Speed Indicator */}
              <div className="sm:col-span-5 flex flex-col items-center justify-center rounded-3xl bg-[#F7F4FF] dark:bg-[#27204D] border border-[#E9DDFF] dark:border-[#3D3175] p-5">
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <svg className="w-40 h-40 -rotate-90" viewBox="0 0 150 150">
                    <defs>
                      <linearGradient id="speedRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#34D399" />
                        <stop offset="50%" stopColor="#FBBF24" />
                        <stop offset="100%" stopColor="#8B5CF6" />
                      </linearGradient>
                    </defs>
                    <circle
                      cx="75"
                      cy="75"
                      r={radius}
                      stroke="#E9DDFF"
                      strokeWidth="12"
                      fill="none"
                      className="dark:opacity-25"
                    />
                    <circle
                      cx="75"
                      cy="75"
                      r={radius}
                      stroke="url(#speedRingGrad)"
                      strokeWidth="12"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-4xl font-bold text-[#211B45] dark:text-white">
                      {activeResult.wpm}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8B5CF6]">
                      WPM
                    </span>
                  </div>
                </div>
                <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9DDFF] dark:bg-[#3A2E75] text-[#5B21B6] dark:text-purple-100 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>+{activeResult.xpEarned} XP Earned</span>
                </div>
              </div>

              {/* 5 Breakdown Stat Tiles */}
              <div className="sm:col-span-7 grid grid-cols-2 gap-3.5">
                <div className="rounded-2xl bg-[#F7F4FF] dark:bg-[#27204D] border border-[#E9DDFF] dark:border-[#3D3175] p-4 flex items-center gap-3">
                  <Target className="w-5 h-5 text-[#34D399] shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-[#6B6394] dark:text-purple-300">Accuracy</p>
                    <p className="font-display text-xl font-bold text-[#211B45] dark:text-white">
                      {activeResult.accuracy}%
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F7F4FF] dark:bg-[#27204D] border border-[#E9DDFF] dark:border-[#3D3175] p-4 flex items-center gap-3">
                  <Clock className="w-5 h-5 text-[#8B5CF6] shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-[#6B6394] dark:text-purple-300">Time Taken</p>
                    <p className="font-display text-xl font-bold text-[#211B45] dark:text-white">
                      {activeResult.timeTaken}s
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#ECFDF5] dark:bg-emerald-950/35 border border-[#A7F3D0] dark:border-emerald-800/60 p-4 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-[#047857] dark:text-emerald-300">Correct Chars</p>
                    <p className="font-display text-xl font-bold text-[#065F46] dark:text-white">
                      {activeResult.correctChars}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#FFF1F2] dark:bg-rose-950/35 border border-[#FECDD3] dark:border-rose-800/60 p-4 flex items-center gap-3">
                  <XCircle className="w-5 h-5 text-[#FB7185] shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-[#BE123C] dark:text-rose-300">Incorrect Chars</p>
                    <p className="font-display text-xl font-bold text-[#9F1239] dark:text-white">
                      {activeResult.incorrectChars}
                    </p>
                  </div>
                </div>

                <div className="col-span-2 rounded-2xl bg-[#F3FBFF] dark:bg-[#1D2D4E] border border-[#BDEBFF] dark:border-[#2E4B80] p-3.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0369A1] dark:text-sky-200">
                    Total Characters Typed
                  </span>
                  <span className="font-display text-lg font-bold text-[#211B45] dark:text-white">
                    {activeResult.totalChars} chars
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={activeResult.mode === "race" ? "/race" : "/test"}
                className="btn-gradient px-6 py-3 text-sm inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Try Again</span>
              </Link>
              <Link
                href="/statistics"
                className="btn-soft px-6 py-3 text-sm inline-flex items-center gap-2"
              >
                <BarChart3 className="w-4 h-4 text-[#8B5CF6]" />
                <span>View Statistics</span>
              </Link>
              <Link
                href="/"
                className="btn-soft px-5 py-3 text-sm inline-flex items-center gap-2"
              >
                <Home className="w-4 h-4 text-[#EC4899]" />
                <span>Back to Home</span>
              </Link>
            </div>
          </div>

          {/* Right Celebrating Mascot */}
          <div className="lg:col-span-4 flex justify-center">
            <MascotArtwork
              variant="celebrate"
              speechBubble={activeResult.wonRace === false ? "Rematch Time!" : "Keep Going!"}
              moodLabel={
                activeResult.mode === "race"
                  ? activeResult.wonRace
                    ? "Race Winner! 🏆"
                    : "Close Race! 🤖"
                  : `Raw ${activeResult.rawWpm} WPM`
              }
              className="w-64 h-64 sm:w-72 sm:h-72"
            />
          </div>
        </div>
      </section>

      {/* Newly Unlocked Achievements Showcase */}
      {unlockedDefs.length > 0 && (
        <section className="glass-card p-6 space-y-4 border-2 border-[#FDE68A] dark:border-amber-600/50 animate-pop-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#F59E0B]" />
              <h2 className="font-display text-xl font-bold text-[#211B45] dark:text-white">
                Achievements Unlocked!
              </h2>
            </div>
            <Link href="/achievements" className="text-xs font-bold text-[#8B5CF6] hover:underline">
              View All Badges →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {unlockedDefs.map((ach) => (
              <div
                key={ach.id}
                className="rounded-2xl bg-[#F7F4FF] dark:bg-[#27204D] border border-[#E9DDFF] dark:border-[#3D3175] p-4 flex items-center gap-3.5"
              >
                <AchievementBadgeIcon
                  badgeType={ach.badgeType}
                  colorFrom={ach.colorFrom}
                  colorTo={ach.colorTo}
                  unlocked
                  size="sm"
                />
                <div>
                  <p className="font-display font-bold text-sm text-[#211B45] dark:text-white">
                    {ach.title}
                  </p>
                  <p className="text-xs text-[#6B6394] dark:text-purple-200">{ach.subtitle}</p>
                  <span className="text-[11px] font-bold text-[#10B981]">+{ach.xpReward} XP</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

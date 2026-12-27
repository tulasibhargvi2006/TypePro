"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bot,
  Flame,
  Keyboard,
  LogIn,
  Play,
  Sparkles,
  Target,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import { useTypePro } from "@/context/TypeProContext";
import { MascotArtwork } from "@/components/MascotArtwork";
import { getDailyChallenge } from "@/data/prompts";
import { getLevelInfo } from "@/data/achievements";

export default function HomePage() {
  const { profile, user, hydrated } = useTypePro();
  const daily = getDailyChallenge();
  const levelInfo = getLevelInfo(profile.xp);

  const bestWpmDisplay = hydrated && profile.totalTests > 0 ? `${profile.bestWpm} WPM` : "0 WPM";
  const bestAccDisplay = hydrated && profile.totalTests > 0 ? `${profile.bestAccuracy}%` : "0%";

  return (
    <div className="space-y-12 pb-6">
      {/* HERO SECTION */}
      <section className="glass-card p-6 sm:p-10 lg:p-12 relative overflow-hidden">
        {/* Soft background pastel orbs inside hero */}
        <div className="pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-full bg-[#FFDCF1]/60 dark:bg-pink-500/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-[#BDEBFF]/60 dark:bg-sky-500/10 blur-2xl" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy & CTAs */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#8B5CF6]/15 via-[#EC4899]/15 to-[#38BDF8]/15 border border-[#E9DDFF] dark:border-[#3D3175] text-xs sm:text-sm font-bold text-[#6D28D9] dark:text-purple-200">
              <Zap className="w-4 h-4 text-[#8B5CF6] fill-[#8B5CF6]" />
              <span>Type Faster • Achieve More</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-[#211B45] dark:text-white">
              How Fast Can{" "}
              <span className="block sm:inline">
                You{" "}
                <span className="bg-gradient-to-r from-[#8B5CF6] via-[#6366F1] to-[#38BDF8] bg-clip-text text-transparent">
                  Type?
                </span>
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#5B5380] dark:text-purple-200/85 max-w-xl leading-relaxed">
              Challenge your fingers. Beat your records. Become a Typing Master!
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/test"
                className="btn-gradient px-7 py-3.5 text-base inline-flex items-center gap-2.5"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Start Typing</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/race"
                className="btn-soft px-6 py-3.5 text-base inline-flex items-center gap-2"
              >
                <Bot className="w-4 h-4 text-[#8B5CF6]" />
                <span>Race vs Bot</span>
              </Link>

              {!(hydrated && user) && (
                <Link
                  href="/login"
                  className="btn-soft px-5 py-3.5 text-base inline-flex items-center gap-2 border-[#D8B4FE] text-[#6D28D9] dark:text-purple-200"
                >
                  <LogIn className="w-4 h-4 text-[#8B5CF6]" />
                  <span>Sign In / Register</span>
                </Link>
              )}
            </div>

            {/* Best WPM & Best Accuracy Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 max-w-lg">
              <div className="rounded-3xl bg-[#F7F4FF]/90 dark:bg-[#27204D]/90 border border-[#E9DDFF] dark:border-[#3D3175] p-4 flex items-center gap-3.5 shadow-sm hover:-translate-y-0.5 transition-transform">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FDE68A] to-[#F59E0B] flex items-center justify-center shadow-sm shrink-0">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#6B6394] dark:text-purple-300">
                    Your Best Speed
                  </p>
                  <p className="font-display text-2xl font-bold text-[#211B45] dark:text-white">
                    {bestWpmDisplay}
                  </p>
                </div>
              </div>

              <div className="rounded-3xl bg-[#F7F4FF]/90 dark:bg-[#27204D]/90 border border-[#E9DDFF] dark:border-[#3D3175] p-4 flex items-center gap-3.5 shadow-sm hover:-translate-y-0.5 transition-transform">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FFDCF1] to-[#FB7185] flex items-center justify-center shadow-sm shrink-0">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#6B6394] dark:text-purple-300">
                    Best Accuracy
                  </p>
                  <p className="font-display text-2xl font-bold text-[#211B45] dark:text-white">
                    {bestAccDisplay}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Cute Cat Mascot */}
          <div className="lg:col-span-5 flex justify-center">
            <MascotArtwork
              variant="hero"
              speechBubble="Type Like a Pro!"
              moodLabel={
                hydrated && profile.totalTests > 0
                  ? `Lv.${levelInfo.level} • ${profile.streak}d Streak 🔥`
                  : "Ready to Play! 🎧"
              }
              className="w-72 h-72 sm:w-80 sm:h-80"
            />
          </div>
        </div>
      </section>

      {/* FEATURED TYPING CHALLENGES */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#8B5CF6]">
              Playful Modes
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#211B45] dark:text-white">
              Featured Typing Challenges
            </h2>
          </div>
          <Link
            href="/test"
            className="text-sm font-bold text-[#8B5CF6] hover:text-[#6D28D9] inline-flex items-center gap-1"
          >
            <span>Explore all modes</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Daily Challenge Card */}
          <div className="glass-card p-6 flex flex-col justify-between gap-5 hover:-translate-y-1 transition-all duration-200 border-t-4 border-t-[#8B5CF6]">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9DDFF] dark:bg-[#3A2E75] text-[#5B21B6] dark:text-purple-100 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  Daily Challenge
                </span>
                <span className="text-xs font-bold text-[#10B981] bg-[#D1FAE5] dark:bg-emerald-900/40 px-2.5 py-1 rounded-full">
                  +{daily.bonusXp} Bonus XP
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-[#211B45] dark:text-white">
                {daily.title}
              </h3>
              <p className="text-sm text-[#5B5380] dark:text-purple-200/80 leading-relaxed">
                {daily.subtitle}. Complete today&apos;s curated passage to keep your daily streak glowing!
              </p>
            </div>
            <Link
              href="/test?mode=daily"
              className="btn-gradient w-full py-2.5 text-sm inline-flex items-center justify-center gap-2"
            >
              <span>Play Daily Challenge</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Typing Race Card */}
          <div className="glass-card p-6 flex flex-col justify-between gap-5 hover:-translate-y-1 transition-all duration-200 border-t-4 border-t-[#38BDF8]">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#BDEBFF] dark:bg-sky-900/50 text-[#0369A1] dark:text-sky-200 text-xs font-bold">
                  <Bot className="w-3.5 h-3.5" />
                  AI Versus Mode
                </span>
                <span className="text-xs font-bold text-[#8B5CF6] bg-[#F5F0FF] dark:bg-[#2F255E] px-2.5 py-1 rounded-full">
                  +80 Win XP
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-[#211B45] dark:text-white">
                Typing Race vs RoboType
              </h3>
              <p className="text-sm text-[#5B5380] dark:text-purple-200/80 leading-relaxed">
                Go paw-to-circuit in a live head-to-head sprint! Choose bot speed and cross the finish line first.
              </p>
            </div>
            <Link
              href="/race"
              className="btn-soft w-full py-2.5 text-sm inline-flex items-center justify-center gap-2 border-[#BDEBFF] text-[#0369A1] dark:text-sky-200"
            >
              <span>Enter Race Arena</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* 60s Classic Pro Sprint */}
          <div className="glass-card p-6 flex flex-col justify-between gap-5 hover:-translate-y-1 transition-all duration-200 border-t-4 border-t-[#F472B6]">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFDCF1] dark:bg-pink-900/50 text-[#BE185D] dark:text-pink-200 text-xs font-bold">
                  <Timer className="w-3.5 h-3.5" />
                  60s Classic
                </span>
                <span className="text-xs font-bold text-[#F59E0B] bg-[#FEF3C7] dark:bg-amber-900/40 px-2.5 py-1 rounded-full">
                  Leaderboard Eligible
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-[#211B45] dark:text-white">
                Pro Speed Benchmark
              </h3>
              <p className="text-sm text-[#5B5380] dark:text-purple-200/80 leading-relaxed">
                Pick 15s, 30s, 60s, or 120s across Easy, Medium, or Hard passages with real-time WPM tracking.
              </p>
            </div>
            <Link
              href="/test?time=60&difficulty=medium"
              className="btn-soft w-full py-2.5 text-sm inline-flex items-center justify-center gap-2 border-[#FFDCF1] text-[#BE185D] dark:text-pink-200"
            >
              <span>Start 60s Sprint</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="glass-card p-6 sm:p-10 space-y-7">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9DDFF] dark:bg-[#3A2E75] text-[#6D28D9] dark:text-purple-200 text-xs font-bold">
            <Flame className="w-3.5 h-3.5 text-[#FB7185]" />
            How It Works
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#211B45] dark:text-white">
            Three Simple Steps to Typing Mastery
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-3xl bg-[#F7F4FF] dark:bg-[#27204D] border border-[#E9DDFF] dark:border-[#3D3175] p-6 space-y-3 hover:shadow-card transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-[#E9DDFF] dark:bg-[#3F317A] text-[#7C3AED] dark:text-purple-200 flex items-center justify-center font-display text-xl font-bold">
              1
            </div>
            <div className="flex items-center gap-2 font-display text-lg font-bold text-[#211B45] dark:text-white">
              <Timer className="w-5 h-5 text-[#8B5CF6]" />
              <span>Choose Your Mode</span>
            </div>
            <p className="text-sm text-[#5B5380] dark:text-purple-200/80 leading-relaxed">
              Select 15s, 30s, 60s, or 120s and pick Easy, Medium, or Hard difficulty—or try a custom pastel theme.
            </p>
          </div>

          <div className="rounded-3xl bg-[#F3FBFF] dark:bg-[#1D2D4E] border border-[#BDEBFF] dark:border-[#2E4B80] p-6 space-y-3 hover:shadow-card transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-[#BDEBFF] dark:bg-[#28477A] text-[#0284C7] dark:text-sky-200 flex items-center justify-center font-display text-xl font-bold">
              2
            </div>
            <div className="flex items-center gap-2 font-display text-lg font-bold text-[#211B45] dark:text-white">
              <Keyboard className="w-5 h-5 text-[#0EA5E9]" />
              <span>Type With Live Rhythm</span>
            </div>
            <p className="text-sm text-[#5B5380] dark:text-purple-200/80 leading-relaxed">
              Watch instant mint-green & coral-red feedback, helpful finger hints, and crisp mechanical sound effects.
            </p>
          </div>

          <div className="rounded-3xl bg-[#FFF5FB] dark:bg-[#351F47] border border-[#FFDCF1] dark:border-[#5D3373] p-6 space-y-3 hover:shadow-card transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-[#FFDCF1] dark:bg-[#5B2E6E] text-[#DB2777] dark:text-pink-200 flex items-center justify-center font-display text-xl font-bold">
              3
            </div>
            <div className="flex items-center gap-2 font-display text-lg font-bold text-[#211B45] dark:text-white">
              <Award className="w-5 h-5 text-[#EC4899]" />
              <span>Earn XP & Climb Ranks</span>
            </div>
            <p className="text-sm text-[#5B5380] dark:text-purple-200/80 leading-relaxed">
              Unlock shiny badges, level up your cat mascot, track weekly charts, and challenge the leaderboard!
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

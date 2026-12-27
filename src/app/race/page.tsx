"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bot, Flag, RotateCcw, Sparkles, Trophy, Zap } from "lucide-react";
import { useTypePro } from "@/context/TypeProContext";
import { getRandomPrompt } from "@/data/prompts";
import { playKeySound, playVictorySound } from "@/lib/sound";
import { MascotArtwork } from "@/components/MascotArtwork";

type BotTier = {
  id: string;
  label: string;
  targetWpm: number;
  badge: string;
};

const BOT_TIERS: BotTier[] = [
  { id: "chill", label: "Chill Bot", targetWpm: 35, badge: "Easy" },
  { id: "pro", label: "Pro Bot", targetWpm: 55, badge: "Medium" },
  { id: "turbo", label: "Turbo Bot", targetWpm: 80, badge: "Hard" },
];

export default function TypingRacePage() {
  const router = useRouter();
  const { profile, recordTest } = useTypePro();

  const [botTier, setBotTier] = useState<BotTier>(BOT_TIERS[1]);
  const [passage, setPassage] = useState<string>(() =>
    getRandomPrompt("medium").slice(0, 195).trim()
  );
  const [typed, setTyped] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "running" | "finished">("idle");
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [botChars, setBotChars] = useState<number>(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const startTimeRef = useRef<number | null>(null);
  const finishedOnceRef = useRef<boolean>(false);

  const resetRace = useCallback(
    (nextTier: BotTier = botTier) => {
      finishedOnceRef.current = false;
      startTimeRef.current = null;
      setBotTier(nextTier);
      setTyped("");
      setElapsedMs(0);
      setBotChars(0);
      setStatus("idle");
      const raw = getRandomPrompt(
        nextTier.id === "chill" ? "easy" : nextTier.id === "pro" ? "medium" : "hard"
      );
      // Trim to a crisp sentence boundary around 170-210 chars for an exciting race
      const slice = raw.slice(0, 200);
      const lastSpace = slice.lastIndexOf(" ");
      setPassage(lastSpace > 110 ? slice.slice(0, lastSpace) : slice);
      setTimeout(() => inputRef.current?.focus(), 40);
    },
    [botTier]
  );

  const finishRace = useCallback(
    (finalTyped: string, userWon: boolean, finalElapsedMs: number) => {
      if (finishedOnceRef.current) return;
      finishedOnceRef.current = true;
      setStatus("finished");

      let correct = 0;
      for (let i = 0; i < finalTyped.length; i++) {
        if (finalTyped[i] === passage[i]) correct++;
      }
      const total = finalTyped.length;
      const incorrect = total - correct;
      const accuracy = total > 0 ? Math.round((correct / total) * 100) : 100;
      const timeTaken = Math.max(1, Math.round(finalElapsedMs / 1000));
      const wpm = Math.round((correct / 5) / (timeTaken / 60));
      const rawWpm = Math.round((total / 5) / (timeTaken / 60));

      playVictorySound(profile.soundEnabled);

      recordTest({
        wpm,
        rawWpm,
        accuracy,
        correctChars: correct,
        incorrectChars: incorrect,
        totalChars: total,
        duration: timeTaken,
        timeTaken,
        difficulty: botTier.id === "chill" ? "easy" : botTier.id === "pro" ? "medium" : "hard",
        mode: "race",
        wonRace: userWon,
        botWpm: botTier.targetWpm,
      });

      router.push("/results");
    },
    [botTier, passage, profile.soundEnabled, recordTest, router]
  );

  // Race loop updating user timer & RoboType progress
  useEffect(() => {
    if (status !== "running") return;

    const charsPerSec = (botTier.targetWpm * 5) / 60;
    const interval = window.setInterval(() => {
      if (!startTimeRef.current) return;
      const nowMs = Date.now() - startTimeRef.current;
      setElapsedMs(nowMs);

      const sec = nowMs / 1000;
      // Smooth slight organic cadence wave
      const wave = Math.sin(sec * 2.1) * 1.4;
      const nextBot = Math.min(passage.length, Math.floor(sec * charsPerSec + wave));
      setBotChars(Math.max(0, nextBot));

      if (nextBot >= passage.length) {
        window.clearInterval(interval);
        finishRace(typed, false, nowMs);
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [botTier.targetWpm, finishRace, passage.length, status, typed]);

  const metrics = useMemo(() => {
    let correct = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === passage[i]) correct++;
    }
    const sec = Math.max(elapsedMs / 1000, 0.8);
    const userWpm = status === "idle" ? 0 : Math.round((correct / 5) / (sec / 60));
    const userPct = Math.min(100, Math.round((typed.length / passage.length) * 100));
    const botPct = Math.min(100, Math.round((botChars / passage.length) * 100));
    const botLiveWpm = status === "idle" ? 0 : Math.round((botChars / 5) / (sec / 60));
    return { userWpm, userPct, botPct, botLiveWpm };
  }, [botChars, elapsedMs, passage, status, typed]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (status === "finished") return;
    const nextVal = e.target.value;
    if (nextVal.length > passage.length) return;

    if (status === "idle" && nextVal.length > 0) {
      startTimeRef.current = Date.now();
      setStatus("running");
    }

    if (nextVal.length > typed.length) {
      const idx = nextVal.length - 1;
      playKeySound(nextVal[idx] === passage[idx], profile.soundEnabled);
    }

    setTyped(nextVal);

    if (nextVal.length >= passage.length) {
      const finalMs = startTimeRef.current ? Date.now() - startTimeRef.current : 1000;
      finishRace(nextVal, true, finalMs);
    }
  };

  // Live race leaderboard
  const liveStandings = [
    { name: profile.playerName || "You", wpm: metrics.userWpm, isUser: true },
    { name: `RoboType (${botTier.badge})`, wpm: metrics.botLiveWpm, isBot: true },
    { name: "Alex", wpm: 40 },
    { name: "Priya", wpm: 37 },
  ].sort((a, b) => b.wpm - a.wpm);

  return (
    <div className="space-y-6">
      {/* Header + Bot Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8B5CF6]">
            <Flag className="w-3.5 h-3.5" />
            Head-to-Head Sprint
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#211B45] dark:text-white">
            Typing Race: Beat the Computer!
          </h1>
          <p className="text-sm text-[#5B5380] dark:text-purple-200/80">
            Finish the passage before RoboType crosses the checkered flag to earn +80 bonus XP!
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-white/85 dark:bg-[#1E183D]/90 p-1 rounded-full border border-[#EDE6FF] dark:border-[#342A66] shadow-sm self-start">
          {BOT_TIERS.map((tier) => (
            <button
              key={tier.id}
              type="button"
              onClick={() => resetRace(tier)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                botTier.id === tier.id
                  ? "bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] text-white shadow-sm"
                  : "text-[#5B5380] dark:text-purple-200 hover:bg-[#F7F4FF] dark:hover:bg-[#2A2255]"
              }`}
            >
              {tier.label} ({tier.targetWpm})
            </button>
          ))}
        </div>
      </div>

      {/* Race Arena: You VS RoboType + Live Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Versus Stage */}
        <div className="lg:col-span-8 glass-card p-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
            {/* Player Cat */}
            <div className="flex flex-col items-center gap-2">
              <MascotArtwork variant="hero" className="w-28 h-28" />
              <div className="text-center">
                <p className="font-display font-bold text-[#211B45] dark:text-white">
                  {profile.playerName || "You"}
                </p>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white text-xs font-bold shadow-sm">
                  <Zap className="w-3 h-3 fill-white" />
                  {metrics.userWpm} WPM
                </span>
              </div>
            </div>

            {/* VS Emblem */}
            <div className="flex flex-col items-center gap-1">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FBBF24] via-[#F472B6] to-[#8B5CF6] flex items-center justify-center font-display text-2xl font-bold text-white shadow-glow rotate-3">
                VS
              </div>
              <span className="text-[11px] font-bold text-[#6B6394] dark:text-purple-300">
                {status === "idle" ? "Type to start!" : "Race in progress!"}
              </span>
            </div>

            {/* RoboType */}
            <div className="flex flex-col items-center gap-2">
              <MascotArtwork variant="robot" className="w-28 h-28" />
              <div className="text-center">
                <p className="font-display font-bold text-[#211B45] dark:text-white inline-flex items-center gap-1">
                  <Bot className="w-4 h-4 text-[#0EA5E9]" />
                  <span>RoboType</span>
                </p>
                <div>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#BDEBFF] dark:bg-sky-900/60 text-[#0369A1] dark:text-sky-200 text-xs font-bold">
                    {metrics.botLiveWpm} WPM
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Dual Progress Race Tracks */}
          <div className="space-y-3 bg-[#F7F4FF] dark:bg-[#171233] rounded-3xl p-4 border border-[#E9DDFF] dark:border-[#342A66]">
            {/* User Track */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#5B21B6] dark:text-purple-200">🐱 {profile.playerName || "You"}</span>
                <span className="text-[#8B5CF6]">{metrics.userPct}%</span>
              </div>
              <div className="relative h-4 rounded-full bg-white dark:bg-[#282052] overflow-hidden border border-[#E9DDFF] dark:border-[#3D3175]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#FBBF24] transition-all duration-100"
                  style={{ width: `${Math.max(3, metrics.userPct)}%` }}
                />
              </div>
            </div>

            {/* Bot Track */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#0369A1] dark:text-sky-200">🤖 RoboType ({botTier.targetWpm} WPM)</span>
                <span className="text-[#0EA5E9]">{metrics.botPct}%</span>
              </div>
              <div className="relative h-4 rounded-full bg-white dark:bg-[#282052] overflow-hidden border border-[#BDEBFF] dark:border-[#2E4B80]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#6366F1] transition-all duration-100"
                  style={{ width: `${Math.max(3, metrics.botPct)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live Leaderboard Mini Card */}
        <div className="lg:col-span-4 glass-card p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#211B45] dark:text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#F59E0B]" />
              <span>Live Race Standings</span>
            </h2>
            <div className="space-y-2.5">
              {liveStandings.map((racer, idx) => (
                <div
                  key={racer.name}
                  className={`rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-xs font-bold border ${
                    racer.isUser
                      ? "bg-[#E9DDFF]/70 dark:bg-[#8B5CF6]/25 border-[#C4B5FD] text-[#4C1D95] dark:text-white"
                      : racer.isBot
                      ? "bg-[#E0F2FE]/80 dark:bg-sky-900/30 border-[#BAE6FD] dark:border-sky-800 text-[#0369A1] dark:text-sky-200"
                      : "bg-[#F7F4FF] dark:bg-[#27204D] border-[#EDE6FF] dark:border-[#3D3175] text-[#5B5380] dark:text-purple-200"
                  }`}
                >
                  <span>
                    {idx + 1}. {racer.name}
                  </span>
                  <span>{racer.wpm} WPM</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#FFFBEB] dark:bg-amber-950/30 border border-[#FDE68A] dark:border-amber-800/50 p-3 text-xs text-[#92400E] dark:text-amber-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#F59E0B] shrink-0" />
            <span>Beat RoboType once to unlock the Bot Buster achievement!</span>
          </div>
        </div>
      </div>

      {/* Typing Input Card for Race */}
      <div
        onClick={() => inputRef.current?.focus()}
        className="relative cursor-text glass-card p-6 sm:p-8 border-2 border-[#E9DDFF] dark:border-[#3D3175]"
      >
        <input
          ref={inputRef}
          type="text"
          value={typed}
          onChange={handleInputChange}
          autoFocus
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Typing race input"
          className="absolute opacity-0 pointer-events-none w-px h-px"
        />

        {status === "idle" && (
          <div className="mb-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#BDEBFF]/70 dark:bg-sky-900/50 text-[#0369A1] dark:text-sky-200 text-xs font-bold">
            <span>🏁 Start typing the sentence below to launch the race!</span>
          </div>
        )}

        <div className="font-mono text-lg sm:text-2xl leading-[1.85] tracking-wide select-none break-words">
          {passage.split("").map((char, idx) => {
            const isTyped = idx < typed.length;
            const isCurrent = idx === typed.length;
            const isCorrect = isTyped && typed[idx] === char;

            let cls = "text-[#8E86B0] dark:text-purple-300/45";
            if (isTyped) {
              cls = isCorrect
                ? "text-[#10B981] dark:text-[#34D399] font-semibold"
                : "text-[#FB7185] bg-[#FFE4E6] dark:bg-rose-900/50 rounded px-[1px] underline";
            } else if (isCurrent) {
              cls =
                "bg-[#E9DDFF] dark:bg-[#7C3AED] text-[#5B21B6] dark:text-white rounded px-[1px] ring-2 ring-[#8B5CF6] typing-caret font-semibold";
            }

            return (
              <span key={idx} className={cls}>
                {char}
              </span>
            );
          })}
        </div>

        <div className="mt-5 pt-4 border-t border-[#EDE6FF] dark:border-[#342A66] flex items-center justify-between">
          <span className="text-xs font-semibold text-[#6B6394] dark:text-purple-300">
            {typed.length} / {passage.length} characters
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              resetRace(botTier);
            }}
            className="btn-soft px-4 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#8B5CF6]" />
            <span>New Race Passage</span>
          </button>
        </div>
      </div>
    </div>
  );
}

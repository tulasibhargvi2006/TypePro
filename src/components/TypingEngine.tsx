"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Keyboard,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { useTypePro } from "@/context/TypeProContext";
import { getDailyChallenge, getRandomPrompt, TYPING_THEMES } from "@/data/prompts";
import { playKeySound, playVictorySound } from "@/lib/sound";
import { Difficulty, TestMode, TimeMode, TypingTheme } from "@/types/typepro";
import { VisualKeyboard } from "./VisualKeyboard";

const TIME_MODES: TimeMode[] = [15, 30, 60, 120];
const DIFFICULTIES: { id: Difficulty; label: string }[] = [
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
];

export function TypingEngine() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    profile,
    recordTest,
    toggleSound,
    toggleKeyboardGuide,
    setTypingTheme,
  } = useTypePro();

  const initialMode: TestMode = searchParams.get("mode") === "daily" ? "daily" : "standard";
  const paramTime = Number(searchParams.get("time"));
  const initialTime: TimeMode = TIME_MODES.includes(paramTime as TimeMode) ? (paramTime as TimeMode) : 60;
  const paramDiff = searchParams.get("difficulty") as Difficulty | null;
  const daily = useMemo(() => getDailyChallenge(), []);
  const initialDiff: Difficulty =
    initialMode === "daily"
      ? daily.difficulty
      : paramDiff && ["easy", "medium", "hard"].includes(paramDiff)
      ? paramDiff
      : "easy";

  const [mode, setMode] = useState<TestMode>(initialMode);
  const [duration, setDuration] = useState<TimeMode>(initialTime);
  const [difficulty, setDifficulty] = useState<Difficulty>(initialDiff);
  const [prompt, setPrompt] = useState<string>(() =>
    initialMode === "daily" ? daily.text : getRandomPrompt(initialDiff)
  );

  const [typed, setTyped] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "running" | "paused" | "finished">("idle");
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [lastPressedKey, setLastPressedKey] = useState<string | null>(null);
  const [lastWasError, setLastWasError] = useState<boolean>(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const activeCharRef = useRef<HTMLSpanElement>(null);
  const textBoxRef = useRef<HTMLDivElement>(null);

  const runStartRef = useRef<number | null>(null);
  const accumulatedMsRef = useRef<number>(0);
  const finishedOnceRef = useRef<boolean>(false);

  const focusInput = useCallback(() => {
    if (status !== "paused" && status !== "finished") {
      inputRef.current?.focus();
    }
  }, [status]);

  // Reset test with new prompt
  const resetTest = useCallback(
    (nextDiff: Difficulty = difficulty, nextMode: TestMode = mode) => {
      finishedOnceRef.current = false;
      runStartRef.current = null;
      accumulatedMsRef.current = 0;
      setElapsedMs(0);
      setTyped("");
      setStatus("idle");
      setLastPressedKey(null);
      setLastWasError(false);
      setPrompt(nextMode === "daily" ? daily.text : getRandomPrompt(nextDiff, prompt));
      setTimeout(() => inputRef.current?.focus(), 40);
    },
    [daily.text, difficulty, mode, prompt]
  );

  // Sync URL query param changes
  useEffect(() => {
    const qMode: TestMode = searchParams.get("mode") === "daily" ? "daily" : "standard";
    const qTime = Number(searchParams.get("time"));
    const qDiff = searchParams.get("difficulty") as Difficulty | null;
    if (qMode !== mode) {
      setMode(qMode);
      const nextDiff = qMode === "daily" ? daily.difficulty : difficulty;
      setDifficulty(nextDiff);
      resetTest(nextDiff, qMode);
    } else if (TIME_MODES.includes(qTime as TimeMode) && qTime !== duration) {
      setDuration(qTime as TimeMode);
    } else if (qDiff && ["easy", "medium", "hard"].includes(qDiff) && qDiff !== difficulty) {
      setDifficulty(qDiff);
      resetTest(qDiff, qMode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Character metrics
  const metrics = useMemo(() => {
    let correct = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === prompt[i]) correct++;
    }
    const incorrect = typed.length - correct;
    const accuracy = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 100;
    const activeSeconds = Math.max(elapsedMs / 1000, status === "idle" ? 0 : 0.8);
    const wpm = activeSeconds > 0 ? Math.round((correct / 5) / (activeSeconds / 60)) : 0;
    const rawWpm = activeSeconds > 0 ? Math.round((typed.length / 5) / (activeSeconds / 60)) : 0;
    const progressPct = prompt.length > 0 ? Math.min(100, Math.round((typed.length / prompt.length) * 100)) : 0;
    return { correct, incorrect, accuracy, wpm, rawWpm, progressPct };
  }, [elapsedMs, prompt, status, typed]);

  const finishTest = useCallback(
    (finalTyped: string, finalElapsedMs: number) => {
      if (finishedOnceRef.current) return;
      finishedOnceRef.current = true;
      setStatus("finished");

      let correct = 0;
      for (let i = 0; i < finalTyped.length; i++) {
        if (finalTyped[i] === prompt[i]) correct++;
      }
      const total = finalTyped.length;
      const incorrect = total - correct;
      const accuracy = total > 0 ? Math.round((correct / total) * 100) : 100;
      const timeTaken = Math.max(1, Math.min(duration, Math.round(finalElapsedMs / 1000) || duration));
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
        duration,
        timeTaken,
        difficulty,
        mode,
        bonusXp: mode === "daily" ? daily.bonusXp : 0,
      });

      router.push("/results");
    },
    [daily.bonusXp, difficulty, duration, mode, profile.soundEnabled, prompt, recordTest, router]
  );

  // High-precision countdown loop
  useEffect(() => {
    if (status !== "running") return;

    const interval = window.setInterval(() => {
      const now = Date.now();
      const totalMs = accumulatedMsRef.current + (runStartRef.current ? now - runStartRef.current : 0);
      setElapsedMs(totalMs);

      if (totalMs >= duration * 1000) {
        window.clearInterval(interval);
        finishTest(typed, duration * 1000);
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [duration, finishTest, status, typed]);

  // Keep active character scrolled into view inside typing box
  useEffect(() => {
    if (activeCharRef.current && textBoxRef.current) {
      const charEl = activeCharRef.current;
      const boxEl = textBoxRef.current;
      const charTop = charEl.offsetTop;
      const boxScroll = boxEl.scrollTop;
      const boxHeight = boxEl.clientHeight;
      if (charTop < boxScroll + 24 || charTop > boxScroll + boxHeight - 54) {
        boxEl.scrollTo({ top: Math.max(0, charTop - 48), behavior: "smooth" });
      }
    }
  }, [typed.length]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (status === "paused" || status === "finished") return;

    const nextVal = e.target.value;
    if (nextVal.length > prompt.length) return;

    if (status === "idle" && nextVal.length > 0) {
      runStartRef.current = Date.now();
      setStatus("running");
    }

    if (nextVal.length > typed.length) {
      const idx = nextVal.length - 1;
      const typedChar = nextVal[idx];
      const isCorrect = typedChar === prompt[idx];
      setLastPressedKey(typedChar);
      setLastWasError(!isCorrect);
      playKeySound(isCorrect, profile.soundEnabled);
    }

    setTyped(nextVal);

    if (nextVal.length >= prompt.length) {
      const now = Date.now();
      const totalMs =
        accumulatedMsRef.current + (runStartRef.current ? now - runStartRef.current : 1000);
      finishTest(nextVal, totalMs);
    }
  };

  const togglePause = () => {
    if (status === "running") {
      if (runStartRef.current) {
        accumulatedMsRef.current += Date.now() - runStartRef.current;
        runStartRef.current = null;
      }
      setStatus("paused");
    } else if (status === "paused") {
      runStartRef.current = Date.now();
      setStatus("running");
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  };

  const timeLeftSec = Math.max(0, Math.ceil((duration * 1000 - elapsedMs) / 1000));
  const mins = String(Math.floor(timeLeftSec / 60)).padStart(2, "0");
  const secs = String(timeLeftSec % 60).padStart(2, "0");
  const timerPct = Math.max(0, Math.min(100, (timeLeftSec / duration) * 100));

  // Circular SVG ring geometry
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (timerPct / 100) * circumference;

  const theme = TYPING_THEMES[profile.typingTheme] ?? TYPING_THEMES.lavender;

  // Dynamic cute mascot reaction message
  let mascotReaction = "You Got This! ^w^";
  let mascotEmoji = "😺";
  if (status === "paused") {
    mascotReaction = "Take a cozy breather!";
    mascotEmoji = "😴";
  } else if (status === "running") {
    if (lastWasError) {
      mascotReaction = "Oops! Stay steady!";
      mascotEmoji = "🙀";
    } else if (metrics.wpm >= 75) {
      mascotReaction = "Zooming! Super fast!";
      mascotEmoji = "⚡";
    } else if (metrics.progressPct >= 50) {
      mascotReaction = "Halfway there! Go!";
      mascotEmoji = "😻";
    } else {
      mascotReaction = "Awesome rhythm!";
      mascotEmoji = "🎧";
    }
  }

  return (
    <div className="space-y-5">
      {/* Top Mode & Controls Bar */}
      <div className="glass-card p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        {/* Time Duration Pills */}
        <div className="flex items-center gap-1.5 bg-[#F7F4FF] dark:bg-[#14102B]/70 p-1 rounded-full border border-[#EDE6FF] dark:border-[#342A66]">
          {TIME_MODES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setDuration(t);
                resetTest(difficulty, mode);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
                duration === t
                  ? "bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-sm"
                  : "text-[#5B5380] dark:text-purple-200 hover:bg-white dark:hover:bg-[#2A2255]"
              }`}
            >
              {t}s
            </button>
          ))}
        </div>

        {/* Mode Badge if Daily */}
        {mode === "daily" && (
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#FFDCF1] to-[#E9DDFF] dark:from-[#4A255E] dark:to-[#34286A] text-[#6D28D9] dark:text-purple-100 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#EC4899]" />
            <span>Daily Challenge: {daily.title} (+{daily.bonusXp} XP)</span>
          </div>
        )}

        {/* Difficulty Pills + Tools */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-[#F7F4FF] dark:bg-[#14102B]/70 p-1 rounded-full border border-[#EDE6FF] dark:border-[#342A66]">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setMode("standard");
                  setDifficulty(d.id);
                  resetTest(d.id, "standard");
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
                  difficulty === d.id && mode !== "daily"
                    ? "bg-[#8B5CF6] text-white shadow-sm"
                    : "text-[#5B5380] dark:text-purple-200 hover:bg-white dark:hover:bg-[#2A2255]"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          {/* Custom Typing Theme Picker */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowThemeMenu((v) => !v)}
              title="Custom Typing Theme"
              className="p-2 rounded-full bg-[#F7F4FF] dark:bg-[#282052] text-[#6D28D9] dark:text-purple-200 border border-[#E9DDFF] dark:border-[#3D3175] hover:scale-105 transition-transform"
            >
              <Palette className="w-4 h-4" />
            </button>
            {showThemeMenu && (
              <div className="absolute right-0 mt-2 w-48 glass-card p-2 z-30 space-y-1 animate-pop-in">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#8B5CF6] px-2 py-1">
                  Typing Box Theme
                </p>
                {(Object.keys(TYPING_THEMES) as TypingTheme[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setTypingTheme(key);
                      setShowThemeMenu(false);
                    }}
                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                      profile.typingTheme === key
                        ? "bg-[#E9DDFF] dark:bg-[#3D3175] text-[#5B21B6] dark:text-white"
                        : "hover:bg-[#F7F4FF] dark:hover:bg-[#2A2255] text-[#4C4473] dark:text-purple-200"
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: TYPING_THEMES[key].badge }}
                    />
                    <span>{TYPING_THEMES[key].name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Visual Keyboard Toggle */}
          <button
            type="button"
            onClick={toggleKeyboardGuide}
            title={profile.showKeyboardGuide ? "Hide Keyboard Guide" : "Show Keyboard Guide"}
            className={`p-2 rounded-full border transition-all hover:scale-105 ${
              profile.showKeyboardGuide
                ? "bg-[#E9DDFF] dark:bg-[#8B5CF6] text-[#5B21B6] dark:text-white border-[#D8B4FE]"
                : "bg-[#F7F4FF] dark:bg-[#282052] text-[#6B6394] dark:text-purple-200 border-[#E9DDFF] dark:border-[#3D3175]"
            }`}
          >
            <Keyboard className="w-4 h-4" />
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={toggleSound}
            title={profile.soundEnabled ? "Sound On" : "Sound Off"}
            className="p-2 rounded-full bg-[#F7F4FF] dark:bg-[#282052] text-[#6D28D9] dark:text-purple-200 border border-[#E9DDFF] dark:border-[#3D3175] hover:scale-105 transition-transform"
          >
            {profile.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Live HUD: Circular Timer + WPM + Accuracy + Cute Sticky Note Reaction */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-center">
        {/* Circular Gradient Timer */}
        <div className="glass-card p-4 flex items-center justify-center gap-4 col-span-2 sm:col-span-1">
          <div className="relative w-24 h-24 flex items-center justify-center">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 110 110">
              <defs>
                <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8B5CF6" />
                  <stop offset="50%" stopColor="#EC4899" />
                  <stop offset="100%" stopColor="#38BDF8" />
                </linearGradient>
              </defs>
              <circle
                cx="55"
                cy="55"
                r={radius}
                stroke="#EDE6FF"
                strokeWidth="8"
                fill="none"
                className="dark:opacity-20"
              />
              <circle
                cx="55"
                cy="55"
                r={radius}
                stroke="url(#timerGrad)"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-150"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-xl font-bold text-[#211B45] dark:text-white tabular-nums">
                {mins}:{secs}
              </span>
              <span className="text-[10px] font-semibold text-[#6B6394] dark:text-purple-300">
                Time Left
              </span>
            </div>
          </div>
        </div>

        {/* Live WPM */}
        <div className="glass-card p-4 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FDE68A] to-[#F59E0B] flex items-center justify-center shadow-sm shrink-0">
            <Zap className="w-6 h-6 text-white fill-white" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#6B6394] dark:text-purple-300">Live Speed</p>
            <p className="font-display text-3xl font-bold text-[#211B45] dark:text-white tabular-nums">
              {metrics.wpm} <span className="text-sm font-semibold text-[#8B5CF6]">WPM</span>
            </p>
          </div>
        </div>

        {/* Live Accuracy */}
        <div className="glass-card p-4 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FFDCF1] to-[#FB7185] flex items-center justify-center shadow-sm shrink-0">
            <Target className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#6B6394] dark:text-purple-300">Accuracy</p>
            <p className="font-display text-3xl font-bold text-[#211B45] dark:text-white tabular-nums">
              {metrics.accuracy}%
            </p>
          </div>
        </div>

        {/* Cute Animated Mascot Reaction Sticky Card */}
        <div className="col-span-2 sm:col-span-1 rounded-[24px] bg-[#FEF3C7]/90 dark:bg-[#3A2E52] border-2 border-[#FDE68A] dark:border-[#6D5691] p-4 shadow-card flex items-center gap-3 rotate-[0.8deg]">
          <span className="text-3xl animate-bounce" aria-hidden="true">
            {mascotEmoji}
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#B45309] dark:text-amber-300">
              Kitty Coach
            </p>
            <p className="font-display text-sm font-bold text-[#78350F] dark:text-amber-100">
              {mascotReaction}
            </p>
          </div>
        </div>
      </div>

      {/* Main Typing Box Card */}
      <div
        onClick={focusInput}
        className={`relative cursor-text rounded-[30px] border-2 p-6 sm:p-8 shadow-soft transition-colors ${theme.cardBg} ${theme.border}`}
      >
        {/* Hidden real input */}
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
          aria-label="Typing speed test input"
          className="absolute opacity-0 pointer-events-none w-px h-px"
        />

        {/* Idle prompt helper */}
        {status === "idle" && (
          <div className="mb-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9DDFF]/70 dark:bg-[#3A2E75] text-[#5B21B6] dark:text-purple-100 text-xs font-bold">
            <span>⌨️ Start typing anywhere to begin the countdown!</span>
          </div>
        )}

        {/* Passage Render */}
        <div
          ref={textBoxRef}
          className="max-h-52 overflow-y-auto pr-2 font-mono text-lg sm:text-2xl leading-[1.85] tracking-wide select-none break-words"
        >
          {prompt.split("").map((char, idx) => {
            const isTyped = idx < typed.length;
            const isCurrent = idx === typed.length;
            const isCorrect = isTyped && typed[idx] === char;

            let cls = "text-[#8E86B0] dark:text-purple-300/45";
            if (isTyped) {
              cls = isCorrect
                ? "text-[#10B981] dark:text-[#34D399] font-semibold"
                : "text-[#FB7185] bg-[#FFE4E6] dark:bg-rose-900/50 rounded px-[1px] underline decoration-2";
            } else if (isCurrent) {
              cls =
                "bg-[#E9DDFF] dark:bg-[#7C3AED] text-[#5B21B6] dark:text-white rounded px-[1px] ring-2 ring-[#8B5CF6] typing-caret font-semibold";
            }

            return (
              <span
                key={idx}
                ref={isCurrent ? activeCharRef : undefined}
                className={cls}
              >
                {char === " " && isTyped && !isCorrect ? "·" : char}
              </span>
            );
          })}
        </div>

        {/* Paused Overlay */}
        {status === "paused" && (
          <div className="absolute inset-0 z-20 rounded-[28px] bg-white/80 dark:bg-[#14102B]/85 backdrop-blur-sm flex flex-col items-center justify-center gap-4 animate-pop-in">
            <p className="font-display text-2xl font-bold text-[#211B45] dark:text-white">
              Test Paused ☕
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                togglePause();
              }}
              className="btn-gradient px-6 py-2.5 text-sm inline-flex items-center gap-2"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Resume Typing</span>
            </button>
          </div>
        )}

        {/* Progress Bar + Action Buttons */}
        <div className="mt-6 pt-5 border-t border-[#EDE6FF] dark:border-[#342A66] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:flex-1 flex items-center gap-3">
            <div className="flex-1 h-3.5 rounded-full bg-[#F1EBFF] dark:bg-[#14102B] overflow-hidden p-0.5">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${theme.progressGradient} transition-all duration-150`}
                style={{ width: `${metrics.progressPct}%` }}
              />
            </div>
            <span className="text-xs font-bold text-[#5B21B6] dark:text-purple-200 tabular-nums w-10 text-right">
              {metrics.progressPct}%
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={status === "idle" || status === "finished"}
              onClick={(e) => {
                e.stopPropagation();
                togglePause();
              }}
              className="btn-soft px-4 py-2 text-sm inline-flex items-center gap-1.5 disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {status === "paused" ? (
                <>
                  <Play className="w-4 h-4 text-[#8B5CF6]" />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <Pause className="w-4 h-4 text-[#8B5CF6]" />
                  <span>Pause</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                resetTest(difficulty, mode);
              }}
              className="btn-soft px-4 py-2 text-sm inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4 text-[#EC4899]" />
              <span>Restart</span>
            </button>
          </div>
        </div>
      </div>

      {/* Optional On-screen Keyboard + Finger Hint Guide */}
      {profile.showKeyboardGuide && (
        <VisualKeyboard
          nextChar={prompt[typed.length] ?? ""}
          lastPressedKey={lastPressedKey}
          lastWasError={lastWasError}
        />
      )}
    </div>
  );
}

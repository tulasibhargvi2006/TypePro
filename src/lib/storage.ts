import { ACHIEVEMENTS, getLevelInfo } from "@/data/achievements";
import { Difficulty, TestMode, TestResult, TypingTheme, UserProfile } from "@/types/typepro";

const STORAGE_KEY = "typepro_user_profile_v1";
const LATEST_RESULT_KEY = "typepro_latest_result_v1";

export const DEFAULT_PROFILE: UserProfile = {
  playerName: "You",
  xp: 0,
  level: 1,
  streak: 0,
  lastPlayedDate: null,
  bestWpm: 0,
  bestAccuracy: 0,
  totalTests: 0,
  raceWins: 0,
  unlockedAchievements: [],
  history: [],
  soundEnabled: true,
  showKeyboardGuide: true,
  typingTheme: "lavender",
  darkMode: false,
};

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function loadProfile(): UserProfile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements) ? parsed.unlockedAchievements : [],
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: UserProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore quota errors
  }
}

export function saveLatestResult(result: TestResult, newlyUnlocked: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LATEST_RESULT_KEY, JSON.stringify({ result, newlyUnlocked }));
  } catch {
    // Ignore
  }
}

export function loadLatestResult(): { result: TestResult; newlyUnlocked: string[] } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LATEST_RESULT_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export interface RecordTestInput {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  totalChars: number;
  duration: number;
  timeTaken: number;
  difficulty: Difficulty;
  mode: TestMode;
  wonRace?: boolean;
  botWpm?: number;
  bonusXp?: number;
}

export function applyTestResult(
  prev: UserProfile,
  input: RecordTestInput
): { nextProfile: UserProfile; result: TestResult; newlyUnlocked: string[] } {
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  let nextStreak = prev.streak;
  if (prev.lastPlayedDate === today) {
    nextStreak = Math.max(1, prev.streak);
  } else if (prev.lastPlayedDate === yesterday) {
    nextStreak = prev.streak + 1;
  } else {
    nextStreak = 1;
  }

  const isNewBest = input.wpm > prev.bestWpm && input.wpm > 0;
  const nextBestWpm = Math.max(prev.bestWpm, input.wpm);
  const nextBestAccuracy = Math.max(prev.bestAccuracy, input.accuracy);
  const nextTotalTests = prev.totalTests + 1;
  const nextRaceWins = prev.raceWins + (input.wonRace ? 1 : 0);

  const baseXp = Math.max(30, Math.round(input.wpm * (input.accuracy / 100) * Math.max(1, input.timeTaken / 20)));
  const raceXp = input.wonRace ? 80 : 0;
  const extraXp = input.bonusXp ?? 0;

  const tempProfile: UserProfile = {
    ...prev,
    streak: nextStreak,
    lastPlayedDate: today,
    bestWpm: nextBestWpm,
    bestAccuracy: nextBestAccuracy,
    totalTests: nextTotalTests,
    raceWins: nextRaceWins,
  };

  const newlyUnlocked: string[] = [];
  let achievementXp = 0;
  const nextUnlocked = new Set(prev.unlockedAchievements);

  for (const ach of ACHIEVEMENTS) {
    if (nextUnlocked.has(ach.id)) continue;
    let met = false;
    if (ach.metric === "tests") met = tempProfile.totalTests >= ach.targetValue;
    if (ach.metric === "bestWpm") met = tempProfile.bestWpm >= ach.targetValue;
    if (ach.metric === "bestAccuracy") met = tempProfile.bestAccuracy >= ach.targetValue;
    if (ach.metric === "streak") met = tempProfile.streak >= ach.targetValue;
    if (ach.metric === "raceWins") met = tempProfile.raceWins >= ach.targetValue;

    if (met) {
      nextUnlocked.add(ach.id);
      newlyUnlocked.push(ach.id);
      achievementXp += ach.xpReward;
    }
  }

  const totalXpEarned = baseXp + raceXp + extraXp + achievementXp;
  const nextXp = prev.xp + totalXpEarned;
  const nextLevel = getLevelInfo(nextXp).level;

  const result: TestResult = {
    id: `test_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    wpm: input.wpm,
    rawWpm: input.rawWpm,
    accuracy: input.accuracy,
    correctChars: input.correctChars,
    incorrectChars: input.incorrectChars,
    totalChars: input.totalChars,
    duration: input.duration,
    timeTaken: input.timeTaken,
    difficulty: input.difficulty,
    mode: input.mode,
    date: new Date().toISOString(),
    wonRace: input.wonRace,
    botWpm: input.botWpm,
    xpEarned: totalXpEarned,
    isNewBest,
  };

  const nextProfile: UserProfile = {
    ...tempProfile,
    xp: nextXp,
    level: nextLevel,
    unlockedAchievements: Array.from(nextUnlocked),
    history: [result, ...prev.history].slice(0, 100),
  };

  return { nextProfile, result, newlyUnlocked };
}

export function createDemoProfile(current: UserProfile): UserProfile {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const sampleRuns: Array<{ daysAgo: number; wpm: number; acc: number; dur: number; diff: Difficulty; mode: TestMode }> = [
    { daysAgo: 6, wpm: 54, acc: 93, dur: 60, diff: "easy", mode: "standard" },
    { daysAgo: 5, wpm: 61, acc: 95, dur: 60, diff: "easy", mode: "standard" },
    { daysAgo: 4, wpm: 65, acc: 94, dur: 30, diff: "medium", mode: "standard" },
    { daysAgo: 3, wpm: 72, acc: 96, dur: 60, diff: "medium", mode: "daily" },
    { daysAgo: 2, wpm: 76, acc: 97, dur: 60, diff: "medium", mode: "race" },
    { daysAgo: 1, wpm: 81, acc: 98, dur: 60, diff: "hard", mode: "standard" },
    { daysAgo: 0, wpm: 88, acc: 99, dur: 60, diff: "medium", mode: "standard" },
  ];

  const history: TestResult[] = sampleRuns
    .slice()
    .reverse()
    .map((r, i) => {
      const totalChars = Math.round(r.wpm * 5 * (r.dur / 60));
      const correctChars = Math.round(totalChars * (r.acc / 100));
      return {
        id: `demo_${i}`,
        wpm: r.wpm,
        rawWpm: r.wpm + 3,
        accuracy: r.acc,
        correctChars,
        incorrectChars: totalChars - correctChars,
        totalChars,
        duration: r.dur,
        timeTaken: r.dur,
        difficulty: r.diff,
        mode: r.mode,
        date: new Date(now - r.daysAgo * dayMs).toISOString(),
        wonRace: r.mode === "race" ? true : undefined,
        botWpm: r.mode === "race" ? 68 : undefined,
        xpEarned: 140 + i * 15,
        isNewBest: i === 0,
      };
    });

  const xp = 1150;
  return {
    ...current,
    xp,
    level: getLevelInfo(xp).level,
    streak: 5,
    lastPlayedDate: getTodayKey(),
    bestWpm: 88,
    bestAccuracy: 99,
    totalTests: history.length,
    raceWins: 1,
    unlockedAchievements: [
      "first-test",
      "speedster-40",
      "speed-demon-60",
      "typing-king-80",
      "accuracy-pro-95",
      "streak-starter",
      "bot-buster",
    ],
    history,
  };
}

export function updateProfileSetting(
  profile: UserProfile,
  patch: Partial<Pick<UserProfile, "soundEnabled" | "showKeyboardGuide" | "typingTheme" | "darkMode" | "playerName">>
): UserProfile {
  return { ...profile, ...patch };
}

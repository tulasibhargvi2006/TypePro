export type TimeMode = 15 | 30 | 60 | 120;
export type Difficulty = "easy" | "medium" | "hard";
export type TypingTheme = "lavender" | "sky" | "blossom" | "mint";
export type TestMode = "standard" | "daily" | "race";

export interface TestResult {
  id: string;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  totalChars: number;
  duration: number; // configured seconds (or target length for race)
  timeTaken: number; // actual seconds spent
  difficulty: Difficulty;
  mode: TestMode;
  date: string; // ISO string
  wonRace?: boolean;
  botWpm?: number;
  xpEarned: number;
  isNewBest?: boolean;
}

export interface AchievementDef {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  xpReward: number;
  badgeType: "star" | "bolt" | "flame" | "crown" | "target" | "gem" | "rocket" | "trophy";
  colorFrom: string;
  colorTo: string;
  ringColor: string;
  targetValue: number;
  metric: "tests" | "bestWpm" | "bestAccuracy" | "streak" | "raceWins";
}

export interface UserProfile {
  playerName: string;
  xp: number;
  level: number;
  streak: number;
  lastPlayedDate: string | null; // YYYY-MM-DD
  bestWpm: number;
  bestAccuracy: number;
  totalTests: number;
  raceWins: number;
  unlockedAchievements: string[];
  history: TestResult[];
  soundEnabled: boolean;
  showKeyboardGuide: boolean;
  typingTheme: TypingTheme;
  darkMode: boolean;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatar: string;
  avatarBg: string;
  wpm: number;
  accuracy: number;
  level: number;
  streak: number;
  isUser?: boolean;
}

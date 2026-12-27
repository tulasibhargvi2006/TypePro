import { AchievementDef, UserProfile } from "@/types/typepro";

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "first-test",
    title: "First Test",
    subtitle: "Complete 1 Test",
    description: "Take your very first typing test on TypePro.",
    xpReward: 100,
    badgeType: "star",
    colorFrom: "#60A5FA",
    colorTo: "#8B5CF6",
    ringColor: "#BDEBFF",
    targetValue: 1,
    metric: "tests",
  },
  {
    id: "speedster-40",
    title: "Speedster",
    subtitle: "40 WPM",
    description: "Reach at least 40 words per minute in any test.",
    xpReward: 150,
    badgeType: "bolt",
    colorFrom: "#FBBF24",
    colorTo: "#F59E0B",
    ringColor: "#FEF08A",
    targetValue: 40,
    metric: "bestWpm",
  },
  {
    id: "speed-demon-60",
    title: "Speed Demon",
    subtitle: "60 WPM",
    description: "Hit 60 WPM or faster with steady finger rhythm.",
    xpReward: 250,
    badgeType: "flame",
    colorFrom: "#FB7185",
    colorTo: "#EC4899",
    ringColor: "#FFDCF1",
    targetValue: 60,
    metric: "bestWpm",
  },
  {
    id: "typing-king-80",
    title: "Typing King",
    subtitle: "80 WPM",
    description: "Achieve a blazing 80+ WPM typing speed.",
    xpReward: 400,
    badgeType: "crown",
    colorFrom: "#A855F7",
    colorTo: "#EC4899",
    ringColor: "#E9DDFF",
    targetValue: 80,
    metric: "bestWpm",
  },
  {
    id: "accuracy-pro-95",
    title: "Accuracy Pro",
    subtitle: "95% Accuracy",
    description: "Finish a typing test with 95% accuracy or higher.",
    xpReward: 200,
    badgeType: "target",
    colorFrom: "#34D399",
    colorTo: "#06B6D4",
    ringColor: "#A7F3D0",
    targetValue: 95,
    metric: "bestAccuracy",
  },
  {
    id: "perfect-typist-100",
    title: "Perfect Typist",
    subtitle: "100% Accuracy",
    description: "Complete a full typing test with zero mistakes!",
    xpReward: 500,
    badgeType: "gem",
    colorFrom: "#38BDF8",
    colorTo: "#8B5CF6",
    ringColor: "#BDEBFF",
    targetValue: 100,
    metric: "bestAccuracy",
  },
  {
    id: "streak-starter",
    title: "Streak Champ",
    subtitle: "3 Day Streak",
    description: "Practice typing for 3 days in a row.",
    xpReward: 250,
    badgeType: "rocket",
    colorFrom: "#F97316",
    colorTo: "#F43F5E",
    ringColor: "#FED7AA",
    targetValue: 3,
    metric: "streak",
  },
  {
    id: "bot-buster",
    title: "Bot Buster",
    subtitle: "Beat RoboType",
    description: "Defeat the AI computer opponent in Typing Race.",
    xpReward: 300,
    badgeType: "trophy",
    colorFrom: "#8B5CF6",
    colorTo: "#3B82F6",
    ringColor: "#E9DDFF",
    targetValue: 1,
    metric: "raceWins",
  },
];

export function getAchievementProgress(def: AchievementDef, profile: UserProfile): { current: number; pct: number; unlocked: boolean } {
  let current = 0;
  switch (def.metric) {
    case "tests":
      current = profile.totalTests;
      break;
    case "bestWpm":
      current = profile.bestWpm;
      break;
    case "bestAccuracy":
      current = profile.bestAccuracy;
      break;
    case "streak":
      current = profile.streak;
      break;
    case "raceWins":
      current = profile.raceWins;
      break;
  }
  const unlocked = profile.unlockedAchievements.includes(def.id) || current >= def.targetValue;
  const pct = Math.min(100, Math.round((current / def.targetValue) * 100));
  return { current: Math.min(current, def.targetValue), pct, unlocked };
}

export const LEVEL_TITLES = [
  "Kitten Typist",
  "Sparkle Apprentice",
  "Pastel Paws",
  "Keycap Sprinter",
  "Typing Pro",
  "Cloud Cruiser",
  "Starlight Maestro",
  "Velocity Wizard",
  "Rainbow Legend",
  "Grandmaster Kitty",
];

export function getLevelInfo(xp: number) {
  const xpPerLevel = 250;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const currentLevelXp = xp % xpPerLevel;
  const pct = Math.round((currentLevelXp / xpPerLevel) * 100);
  const title = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
  return { level, currentLevelXp, xpNeeded: xpPerLevel, pct, title };
}

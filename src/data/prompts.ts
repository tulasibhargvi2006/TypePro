import { Difficulty, TypingTheme } from "@/types/typepro";

export const TYPING_PROMPTS: Record<Difficulty, string[]> = {
  easy: [
    "Dream big, work hard, stay focused, and achieve your goals. Every small step forward brings you closer to mastery.",
    "The sun shines bright over the quiet town while a happy cat naps on the warm porch near colorful flowers.",
    "Typing with steady rhythm feels smooth and relaxing. Keep your eyes on the screen and let your fingers glide across the keys.",
    "Morning coffee smells fresh and sweet as clouds drift slowly across the soft blue sky above the park.",
    "A gentle breeze moves through tall green trees while birds sing cheerful songs from the highest branches.",
    "Learning a new skill takes patience and daily practice. Celebrate every bit of progress you make along the way.",
    "Soft music plays in the cozy room while bright stars begin to sparkle outside the window at dusk.",
    "Good habits grow stronger each day when you show up with curiosity, calm energy, and a joyful spirit.",
  ],
  medium: [
    "Consistent typing practice builds effortless muscle memory, allowing ideas to flow directly from your mind onto the screen without hesitation.",
    "Modern mechanical keyboards combine tactile feedback with vibrant pastel lighting, turning everyday writing sessions into a delightful creative ritual.",
    "Accuracy always comes before raw speed: once your fingers find the natural home row rhythm, your words per minute will climb steadily on their own.",
    "Across sunlit studios and bustling cafes, designers craft playful interfaces filled with soft shadows, rounded cards, and charming animated mascots.",
    "When facing a tricky passage, relax your shoulders, breathe steadily, and read one word ahead so your hands stay calm and coordinated.",
    "Technology feels warmest when thoughtful engineering meets human delight, transforming simple daily tools into experiences people genuinely love.",
  ],
  hard: [
    "Precision-engineered algorithms evaluate keystroke cadence, error recovery latency, and burst velocity—delivering sub-millisecond telemetry across every 60-second sprint!",
    "\"Wait,\" she whispered, checking the 24-hour chronometer (04:59:58): \"Did you verify the hexadecimal palette—#F7F4FF, #8B5CF6, and #34D399—before deploying v2.8?\"",
    "Extraordinary craftsmanship demands rigorous attention to micro-interactions: spring-damped transitions, zero-layout-shift typography, and accessible contrast ratios!",
    "Between 1995 and 2025, ergonomic split keyboards evolved dramatically; today's typists optimize layouts (QWERTY, Dvorak, Colemak-DH) to exceed 115 WPM effortlessly.",
    "Quantum-inspired simulations & asynchronous pipelines orchestrate complex workloads—balancing throughput (99.4% reliability) with ultra-responsive feedback loops.",
  ],
};

export const DAILY_CHALLENGES: { title: string; subtitle: string; difficulty: Difficulty; text: string; bonusXp: number }[] = [
  {
    title: "Starlight Sprint",
    subtitle: "Today's Featured Pastel Challenge",
    difficulty: "medium",
    text: "Underneath a lavender twilight sky, nimble fingers dance across glowing pastel keys. Stay calm, keep your accuracy sharp, and chase a brand-new personal record today!",
    bonusXp: 120,
  },
  {
    title: "Cloud Nine Cadence",
    subtitle: "Smooth Rhythm & Zero Mistakes",
    difficulty: "easy",
    text: "Floating clouds drift past bright pastel stars while quick little paws tap out joyful words. Breathe easy, stay accurate, and unlock your daily bonus!",
    bonusXp: 100,
  },
  {
    title: "Cyber Kitty Precision",
    subtitle: "Punctuation & Speed Mastery",
    difficulty: "hard",
    text: "Ready, set, type! Watch those capitals, commas, and numbers (100% focus!) as you race toward the top of today's TypePro leaderboard.",
    bonusXp: 150,
  },
];

export function getDailyChallenge() {
  const now = new Date();
  const dayIndex = (now.getFullYear() * 366 + now.getMonth() * 31 + now.getDate()) % DAILY_CHALLENGES.length;
  return DAILY_CHALLENGES[dayIndex];
}

export function getRandomPrompt(difficulty: Difficulty, exclude?: string): string {
  const pool = TYPING_PROMPTS[difficulty];
  const filtered = exclude ? pool.filter((p) => p !== exclude) : pool;
  const source = filtered.length > 0 ? filtered : pool;
  const first = source[Math.floor(Math.random() * source.length)];
  // Combine two prompts for longer durations (e.g. 60s / 120s) so user doesn't run out
  const remaining = pool.filter((p) => p !== first);
  const second = remaining[Math.floor(Math.random() * remaining.length)] || first;
  return `${first} ${second}`;
}

export const TYPING_THEMES: Record<
  TypingTheme,
  {
    name: string;
    badge: string;
    cardBg: string;
    border: string;
    accent: string;
    progressGradient: string;
  }
> = {
  lavender: {
    name: "Lavender Dream",
    badge: "#8B5CF6",
    cardBg: "bg-white/95 dark:bg-[#231C48]/95",
    border: "border-[#E9DDFF] dark:border-[#3D3175]",
    accent: "#8B5CF6",
    progressGradient: "from-[#8B5CF6] via-[#A78BFA] to-[#60A5FA]",
  },
  sky: {
    name: "Sky Cloud",
    badge: "#38BDF8",
    cardBg: "bg-[#F4FBFF]/95 dark:bg-[#192844]/95",
    border: "border-[#BDEBFF] dark:border-[#2A497A]",
    accent: "#0EA5E9",
    progressGradient: "from-[#38BDF8] via-[#818CF8] to-[#8B5CF6]",
  },
  blossom: {
    name: "Cotton Candy",
    badge: "#F472B6",
    cardBg: "bg-[#FFF7FC]/95 dark:bg-[#311C3D]/95",
    border: "border-[#FFDCF1] dark:border-[#5C316B]",
    accent: "#EC4899",
    progressGradient: "from-[#F472B6] via-[#C084FC] to-[#8B5CF6]",
  },
  mint: {
    name: "Mint Breeze",
    badge: "#34D399",
    cardBg: "bg-[#F3FFF9]/95 dark:bg-[#18332E]/95",
    border: "border-[#A7F3D0] dark:border-[#275C50]",
    accent: "#10B981",
    progressGradient: "from-[#34D399] via-[#38BDF8] to-[#8B5CF6]",
  },
};

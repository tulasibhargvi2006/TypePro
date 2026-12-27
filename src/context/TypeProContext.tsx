"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  applyTestResult,
  createDemoProfile,
  DEFAULT_PROFILE,
  loadLatestResult,
  loadProfile,
  RecordTestInput,
  saveLatestResult,
  saveProfile,
} from "@/lib/storage";
import { Difficulty, TestMode, TestResult, TypingTheme, UserProfile } from "@/types/typepro";

export interface AuthUser {
  id: string;
  email: string;
  avatar: string;
}

interface TypeProContextValue {
  profile: UserProfile;
  user: AuthUser | null;
  authLoading: boolean;
  hydrated: boolean;
  latestRun: { result: TestResult; newlyUnlocked: string[] } | null;
  recordTest: (input: RecordTestInput) => { result: TestResult; newlyUnlocked: string[] };
  toggleSound: () => void;
  toggleKeyboardGuide: () => void;
  toggleDarkMode: () => void;
  setTypingTheme: (theme: TypingTheme) => void;
  setPlayerName: (name: string) => void;
  loadDemoData: () => void;
  resetProgress: () => void;
  signOut: () => Promise<void>;
}

const TypeProContext = createContext<TypeProContextValue | undefined>(undefined);

interface DbProfileRow {
  id: string;
  display_name: string;
  avatar: string;
  xp: number;
  level: number;
  streak: number;
  last_played_date: string | null;
  best_wpm: number;
  best_accuracy: number;
  total_tests: number;
  race_wins: number;
  unlocked_achievements: string[];
  sound_enabled: boolean;
  show_keyboard_guide: boolean;
  typing_theme: string;
  dark_mode: boolean;
}

interface DbTestRow {
  id: string;
  wpm: number;
  raw_wpm: number;
  accuracy: number;
  correct_chars: number;
  incorrect_chars: number;
  total_chars: number;
  duration: number;
  time_taken: number;
  difficulty: string;
  mode: string;
  won_race: boolean | null;
  bot_wpm: number | null;
  xp_earned: number;
  is_new_best: boolean;
  created_at: string;
}

export function TypeProProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [latestRun, setLatestRun] = useState<{ result: TestResult; newlyUnlocked: string[] } | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const syncFromSupabase = useCallback(async (uid: string, email: string, metaName?: string, metaAvatar?: string) => {
    const fallbackName = metaName || email.split("@")[0] || "Player";
    const fallbackAvatar = metaAvatar || "🎧";

    // Immediately mark user as authenticated so Navbar & UI update without waiting on DB queries
    setUser((prev) => ({
      id: uid,
      email,
      avatar: prev?.id === uid ? prev.avatar : fallbackAvatar,
    }));
    setProfile((prev) => ({
      ...prev,
      playerName: prev.playerName === "You" ? fallbackName : prev.playerName,
    }));

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    try {
      const { data: profData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", uid)
        .maybeSingle();

      let dbProf = profData as DbProfileRow | null;

      if (!dbProf) {
        const { data: inserted } = await supabase
          .from("profiles")
          .upsert({
            id: uid,
            display_name: fallbackName,
            avatar: fallbackAvatar,
          })
          .select("*")
          .single();
        dbProf = inserted as DbProfileRow | null;
      }

      const { data: historyRows } = await supabase
        .from("test_results")
        .select("*")
        .eq("user_id", uid)
        .order("created_at", { ascending: false })
        .limit(100);

      const mappedHistory: TestResult[] = ((historyRows as DbTestRow[] | null) ?? []).map((row) => ({
        id: row.id,
        wpm: row.wpm,
        rawWpm: row.raw_wpm,
        accuracy: row.accuracy,
        correctChars: row.correct_chars,
        incorrectChars: row.incorrect_chars,
        totalChars: row.total_chars,
        duration: row.duration,
        timeTaken: row.time_taken,
        difficulty: (row.difficulty as Difficulty) || "easy",
        mode: (row.mode as TestMode) || "standard",
        date: row.created_at,
        wonRace: row.won_race ?? undefined,
        botWpm: row.bot_wpm ?? undefined,
        xpEarned: row.xp_earned,
        isNewBest: row.is_new_best,
      }));

      if (dbProf) {
        setUser({ id: uid, email, avatar: dbProf.avatar || fallbackAvatar });
        setProfile({
          playerName: dbProf.display_name || fallbackName,
          xp: dbProf.xp ?? 0,
          level: dbProf.level ?? 1,
          streak: dbProf.streak ?? 0,
          lastPlayedDate: dbProf.last_played_date,
          bestWpm: dbProf.best_wpm ?? 0,
          bestAccuracy: dbProf.best_accuracy ?? 0,
          totalTests: dbProf.total_tests ?? 0,
          raceWins: dbProf.race_wins ?? 0,
          unlockedAchievements: Array.isArray(dbProf.unlocked_achievements)
            ? dbProf.unlocked_achievements
            : [],
          history: mappedHistory,
          soundEnabled: dbProf.sound_enabled ?? true,
          showKeyboardGuide: dbProf.show_keyboard_guide ?? true,
          typingTheme: (dbProf.typing_theme as TypingTheme) || "lavender",
          darkMode: dbProf.dark_mode ?? false,
        });
      }
    } catch {
      // Keep authenticated user state even if profile table sync encounters a transient error
    }
  }, []);

  useEffect(() => {
    const localLoaded = loadProfile();
    setProfile(localLoaded);
    setLatestRun(loadLatestResult());
    setHydrated(true);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;

    const initAuth = async () => {
      const { data } = await supabase.auth.getUser();
      if (!mounted) return;
      if (data.user) {
        const meta = data.user.user_metadata as { display_name?: string; avatar?: string } | undefined;
        await syncFromSupabase(
          data.user.id,
          data.user.email ?? "",
          meta?.display_name,
          meta?.avatar
        );
      }
      if (mounted) setAuthLoading(false);
    };
    initAuth();

    const { data: sub } = supabase.auth.onAuthStateChange(
      async (_event: AuthChangeEvent, session: Session | null) => {
        if (!mounted) return;
        if (session?.user) {
          const meta = session.user.user_metadata as { display_name?: string; avatar?: string } | undefined;
          await syncFromSupabase(
            session.user.id,
            session.user.email ?? "",
            meta?.display_name,
            meta?.avatar
          );
        } else {
          setUser(null);
          setProfile(loadProfile());
        }
      }
    );

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [syncFromSupabase]);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    if (profile.darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [profile.darkMode, hydrated]);

  const persistProfilePatch = useCallback(
    (patch: Partial<DbProfileRow>) => {
      if (!user) return;
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      supabase
        .from("profiles")
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq("id", user.id)
        .then(() => {});
    },
    [user]
  );

  const updateAndPersist = useCallback(
    (updater: (prev: UserProfile) => UserProfile, dbPatch?: (next: UserProfile) => Partial<DbProfileRow>) => {
      setProfile((prev) => {
        const next = updater(prev);
        if (!user) {
          saveProfile(next);
        } else if (dbPatch) {
          persistProfilePatch(dbPatch(next));
        }
        return next;
      });
    },
    [persistProfilePatch, user]
  );

  const recordTest = useCallback(
    (input: RecordTestInput) => {
      let outcome: { result: TestResult; newlyUnlocked: string[] } = {
        result: {
          id: "temp",
          ...input,
          date: new Date().toISOString(),
          xpEarned: 30,
        },
        newlyUnlocked: [],
      };

      setProfile((prev) => {
        const applied = applyTestResult(prev, input);
        outcome = { result: applied.result, newlyUnlocked: applied.newlyUnlocked };
        saveLatestResult(applied.result, applied.newlyUnlocked);
        setLatestRun(outcome);

        if (!user) {
          saveProfile(applied.nextProfile);
        } else {
          const supabase = createSupabaseBrowserClient();
          if (supabase) {
            supabase
              .from("test_results")
              .insert({
                user_id: user.id,
                wpm: applied.result.wpm,
                raw_wpm: applied.result.rawWpm,
                accuracy: applied.result.accuracy,
                correct_chars: applied.result.correctChars,
                incorrect_chars: applied.result.incorrectChars,
                total_chars: applied.result.totalChars,
                duration: applied.result.duration,
                time_taken: applied.result.timeTaken,
                difficulty: applied.result.difficulty,
                mode: applied.result.mode,
                won_race: applied.result.wonRace ?? null,
                bot_wpm: applied.result.botWpm ?? null,
                xp_earned: applied.result.xpEarned,
                is_new_best: applied.result.isNewBest ?? false,
              })
              .then(() => {});

            persistProfilePatch({
              xp: applied.nextProfile.xp,
              level: applied.nextProfile.level,
              streak: applied.nextProfile.streak,
              last_played_date: applied.nextProfile.lastPlayedDate,
              best_wpm: applied.nextProfile.bestWpm,
              best_accuracy: applied.nextProfile.bestAccuracy,
              total_tests: applied.nextProfile.totalTests,
              race_wins: applied.nextProfile.raceWins,
              unlocked_achievements: applied.nextProfile.unlockedAchievements,
            });
          }
        }

        return applied.nextProfile;
      });

      return outcome;
    },
    [persistProfilePatch, user]
  );

  const toggleSound = useCallback(() => {
    updateAndPersist(
      (p) => ({ ...p, soundEnabled: !p.soundEnabled }),
      (next) => ({ sound_enabled: next.soundEnabled })
    );
  }, [updateAndPersist]);

  const toggleKeyboardGuide = useCallback(() => {
    updateAndPersist(
      (p) => ({ ...p, showKeyboardGuide: !p.showKeyboardGuide }),
      (next) => ({ show_keyboard_guide: next.showKeyboardGuide })
    );
  }, [updateAndPersist]);

  const toggleDarkMode = useCallback(() => {
    updateAndPersist(
      (p) => ({ ...p, darkMode: !p.darkMode }),
      (next) => ({ dark_mode: next.darkMode })
    );
  }, [updateAndPersist]);

  const setTypingTheme = useCallback(
    (typingTheme: TypingTheme) => {
      updateAndPersist(
        (p) => ({ ...p, typingTheme }),
        (next) => ({ typing_theme: next.typingTheme })
      );
    },
    [updateAndPersist]
  );

  const setPlayerName = useCallback(
    (playerName: string) => {
      const trimmed = playerName.trim().slice(0, 18) || "You";
      updateAndPersist(
        (p) => ({ ...p, playerName: trimmed }),
        (next) => ({ display_name: next.playerName })
      );
    },
    [updateAndPersist]
  );

  const loadDemoData = useCallback(() => {
    updateAndPersist((p) => {
      const demo = createDemoProfile(p);
      if (demo.history[0]) {
        saveLatestResult(demo.history[0], ["first-test", "speedster-40"]);
        setLatestRun({ result: demo.history[0], newlyUnlocked: ["first-test", "speedster-40"] });
      }
      return demo;
    });
  }, [updateAndPersist]);

  const resetProgress = useCallback(() => {
    const clean = {
      ...DEFAULT_PROFILE,
      playerName: profile.playerName,
      darkMode: profile.darkMode,
      soundEnabled: profile.soundEnabled,
    };
    if (!user) {
      saveProfile(clean);
    } else {
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        supabase.from("test_results").delete().eq("user_id", user.id).then(() => {});
        persistProfilePatch({
          xp: 0,
          level: 1,
          streak: 0,
          last_played_date: null,
          best_wpm: 0,
          best_accuracy: 0,
          total_tests: 0,
          race_wins: 0,
          unlocked_achievements: [],
        });
      }
    }
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("typepro_latest_result_v1");
    }
    setProfile(clean);
    setLatestRun(null);
  }, [persistProfilePatch, profile.darkMode, profile.playerName, profile.soundEnabled, user]);

  const signOut = useCallback(async () => {
    setUser(null);
    setProfile(loadProfile());
    setLatestRun(null);

    try {
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        await supabase.auth.signOut({ scope: "local" });
      }
    } catch {
      // Continue clearing cookies & storage even if network signOut fails
    }

    if (typeof document !== "undefined") {
      document.cookie.split(";").forEach((c) => {
        const eqPos = c.indexOf("=");
        const name = (eqPos > -1 ? c.slice(0, eqPos) : c).trim();
        if (name.startsWith("sb-")) {
          document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
        }
      });
    }

    if (typeof window !== "undefined") {
      Object.keys(window.localStorage).forEach((key) => {
        if (key.startsWith("sb-")) {
          window.localStorage.removeItem(key);
        }
      });
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
      window.location.assign("/");
    }
  }, []);

  return (
    <TypeProContext.Provider
      value={{
        profile,
        user,
        authLoading,
        hydrated,
        latestRun,
        recordTest,
        toggleSound,
        toggleKeyboardGuide,
        toggleDarkMode,
        setTypingTheme,
        setPlayerName,
        loadDemoData,
        resetProgress,
        signOut,
      }}
    >
      {children}
    </TypeProContext.Provider>
  );
}

export function useTypePro() {
  const ctx = useContext(TypeProContext);
  if (!ctx) throw new Error("useTypePro must be used inside TypeProProvider");
  return ctx;
}

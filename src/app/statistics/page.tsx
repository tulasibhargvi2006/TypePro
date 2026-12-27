"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  Rocket,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { useTypePro } from "@/context/TypeProContext";

type RangeKey = "7D" | "30D" | "90D";

export default function StatisticsPage() {
  const { profile, hydrated, loadDemoData, resetProgress } = useTypePro();
  const [range, setRange] = useState<RangeKey>("7D");
  const [showAllHistory, setShowAllHistory] = useState(false);

  const daysLimit = range === "7D" ? 7 : range === "30D" ? 30 : 90;

  const filteredHistory = useMemo(() => {
    const cutoff = Date.now() - daysLimit * 24 * 60 * 60 * 1000;
    return profile.history.filter((item) => new Date(item.date).getTime() >= cutoff);
  }, [daysLimit, profile.history]);

  const stats = useMemo(() => {
    const list = filteredHistory;
    if (list.length === 0) {
      return {
        avgWpm: 0,
        improvementPct: 0,
        earlierAvg: 0,
        recentAvg: 0,
      };
    }

    const totalWpm = list.reduce((sum, r) => sum + r.wpm, 0);
    const avgWpm = Math.round(totalWpm / list.length);

    // Compare newer half vs older half (history is newest-first)
    if (list.length >= 2) {
      const mid = Math.ceil(list.length / 2);
      const recentSlice = list.slice(0, mid);
      const olderSlice = list.slice(mid);
      const recentAvg = Math.round(recentSlice.reduce((s, r) => s + r.wpm, 0) / recentSlice.length);
      const earlierAvg = Math.round(olderSlice.reduce((s, r) => s + r.wpm, 0) / olderSlice.length);
      const improvementPct =
        earlierAvg > 0 ? Math.round(((recentAvg - earlierAvg) / earlierAvg) * 100) : 0;
      return { avgWpm, improvementPct, earlierAvg, recentAvg };
    }

    return { avgWpm, improvementPct: 0, earlierAvg: list[0].wpm, recentAvg: list[0].wpm };
  }, [filteredHistory]);

  const chartData = useMemo(() => {
    // Chronological order for chart
    const chronological = [...filteredHistory].reverse();
    return chronological.map((item, idx) => {
      const d = new Date(item.date);
      const label = d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
      return {
        name: chronological.length <= 7 ? `${label} #${idx + 1}` : label,
        WPM: item.wpm,
        Accuracy: item.accuracy,
      };
    });
  }, [filteredHistory]);

  const visibleHistory = showAllHistory ? filteredHistory : filteredHistory.slice(0, 6);

  if (!hydrated) {
    return (
      <div className="glass-card p-12 text-center text-sm text-[#6B6394]">
        Loading your statistics...
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header & Range Pills */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8B5CF6]">
            <BarChart3 className="w-3.5 h-3.5" />
            Personal Dashboard
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#211B45] dark:text-white">
            Your Statistics
          </h1>
          <p className="text-sm text-[#5B5380] dark:text-purple-200/80">
            Track your WPM climb, accuracy consistency, and test history over time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {profile.totalTests === 0 ? (
            <button
              type="button"
              onClick={loadDemoData}
              className="btn-soft px-4 py-2 text-xs inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#8B5CF6]" />
              <span>Preview Demo Stats</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={resetProgress}
              title="Reset saved progress"
              className="btn-soft px-3.5 py-2 text-xs inline-flex items-center gap-1.5 text-[#FB7185] hover:text-[#E11D48]"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}

          <div className="flex items-center gap-1 bg-white/85 dark:bg-[#1E183D]/90 p-1 rounded-full border border-[#EDE6FF] dark:border-[#342A66] shadow-sm">
            {(["7D", "30D", "90D"] as RangeKey[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
                  range === r
                    ? "bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-sm"
                    : "text-[#5B5380] dark:text-purple-200 hover:bg-[#F7F4FF] dark:hover:bg-[#2A2255]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4 Top Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FDE68A] to-[#F59E0B] flex items-center justify-center shadow-sm shrink-0">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#6B6394] dark:text-purple-300">Best WPM</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#211B45] dark:text-white">
              {profile.bestWpm}
            </p>
          </div>
        </div>

        <div className="glass-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FFDCF1] to-[#FB7185] flex items-center justify-center shadow-sm shrink-0">
            <Target className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#6B6394] dark:text-purple-300">Best Accuracy</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#211B45] dark:text-white">
              {profile.bestAccuracy}%
            </p>
          </div>
        </div>

        <div className="glass-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#A7F3D0] to-[#10B981] flex items-center justify-center shadow-sm shrink-0">
            <CheckCircle2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#6B6394] dark:text-purple-300">Total Tests</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#211B45] dark:text-white">
              {profile.totalTests}
            </p>
          </div>
        </div>

        <div className="glass-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#E9DDFF] to-[#8B5CF6] flex items-center justify-center shadow-sm shrink-0">
            <Calendar className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#6B6394] dark:text-purple-300">Avg WPM</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#211B45] dark:text-white">
              {stats.avgWpm}
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid: Performance Chart + Progress Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recharts Weekly / Range Performance Graph */}
        <div className="lg:col-span-8 glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-[#211B45] dark:text-white">
                Your Performance
              </h2>
              <p className="text-xs text-[#6B6394] dark:text-purple-300">
                WPM & Accuracy across your last {range}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#F7F4FF] dark:bg-[#282052] text-xs font-bold text-[#8B5CF6]">
              {filteredHistory.length} Sessions
            </span>
          </div>

          {chartData.length > 0 ? (
            <div className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="wpmFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="accFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="#E9DDFF" opacity={0.6} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#6B6394" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#6B6394" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "16px",
                      border: "1px solid #E9DDFF",
                      boxShadow: "0 10px 25px rgba(139,92,246,0.15)",
                      backgroundColor: "#FFFFFF",
                      color: "#211B45",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px", fontWeight: 600 }} />
                  <Area
                    type="monotone"
                    dataKey="WPM"
                    stroke="#8B5CF6"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#wpmFill)"
                    activeDot={{ r: 6 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="Accuracy"
                    stroke="#38BDF8"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#accFill)"
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 rounded-3xl bg-[#F7F4FF] dark:bg-[#241D46] border border-dashed border-[#D8B4FE] dark:border-[#4A3B8F] flex flex-col items-center justify-center text-center p-6 gap-3">
              <TrendingUp className="w-10 h-10 text-[#8B5CF6]" />
              <p className="font-display text-lg font-bold text-[#211B45] dark:text-white">
                No Tests Recorded Yet
              </p>
              <p className="text-xs text-[#5B5380] dark:text-purple-200/80 max-w-sm">
                Complete a typing test to see your colorful WPM and accuracy trend lines appear here—or preview demo stats above!
              </p>
              <Link href="/test" className="btn-gradient px-5 py-2 text-xs">
                Take First Test
              </Link>
            </div>
          )}
        </div>

        {/* Right Side: Typing History List */}
        <div className="lg:col-span-4 glass-card p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#211B45] dark:text-white">
                Typing History
              </h2>
              {filteredHistory.length > 6 && (
                <button
                  type="button"
                  onClick={() => setShowAllHistory((v) => !v)}
                  className="text-xs font-bold text-[#8B5CF6] hover:underline"
                >
                  {showAllHistory ? "Show Less" : "View All →"}
                </button>
              )}
            </div>

            {visibleHistory.length > 0 ? (
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {visibleHistory.map((item) => {
                  const dateStr = new Date(item.date).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  });
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-[#F7F4FF] dark:bg-[#27204D] border border-[#EDE6FF] dark:border-[#3D3175] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                            item.mode === "race"
                              ? "bg-[#38BDF8]"
                              : item.mode === "daily"
                              ? "bg-[#F472B6]"
                              : "bg-[#8B5CF6]"
                          }`}
                        />
                        <div className="truncate">
                          <p className="font-bold text-[#211B45] dark:text-white truncate">
                            {dateStr} • {item.timeTaken}s ({item.difficulty})
                          </p>
                          <p className="text-[11px] text-[#6B6394] dark:text-purple-300 capitalize">
                            {item.mode} mode
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-display font-bold text-sm text-[#5B21B6] dark:text-purple-200">
                          {item.wpm} WPM
                        </p>
                        <p className="text-[11px] font-bold text-[#10B981]">{item.accuracy}%</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#6B6394] dark:text-purple-300 py-8 text-center">
                Your recent runs will show up here after you complete a test.
              </p>
            )}
          </div>

          <Link
            href="/test"
            className="btn-soft w-full py-2.5 text-xs inline-flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#8B5CF6]" />
            <span>Start New Session</span>
          </Link>
        </div>
      </div>

      {/* Bottom Progress Comparison & Improvement Banner */}
      <div className="rounded-[28px] p-6 sm:p-7 bg-gradient-to-r from-[#E9DDFF] via-[#FFDCF1]/80 to-[#BDEBFF]/80 dark:from-[#2C2159] dark:via-[#422354] dark:to-[#1E3557] border border-white/70 dark:border-[#493A8A] shadow-card flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-3xl bg-white/90 dark:bg-[#1E183D] flex items-center justify-center shadow-sm shrink-0">
            <Rocket className="w-7 h-7 text-[#8B5CF6]" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-xl font-bold text-[#211B45] dark:text-white">
                {stats.improvementPct > 0
                  ? `You're improving! +${stats.improvementPct}% faster`
                  : filteredHistory.length > 0
                  ? "Steady Progress! Keep up the great work!"
                  : "Ready to Launch Your Typing Journey!"}
              </h3>
              {stats.improvementPct > 0 && (
                <span className="inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full bg-[#34D399] text-white text-xs font-bold">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  +{stats.improvementPct}%
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#4C4473] dark:text-purple-100/85 mt-0.5">
              {filteredHistory.length >= 2
                ? `Recent average: ${stats.recentAvg} WPM compared to earlier average: ${stats.earlierAvg} WPM.`
                : "Take a few typing tests to unlock automated early-vs-recent speed comparisons."}
            </p>
          </div>
        </div>

        <Link href="/race" className="btn-gradient px-6 py-3 text-sm shrink-0">
          Challenge RoboType →
        </Link>
      </div>
    </div>
  );
}

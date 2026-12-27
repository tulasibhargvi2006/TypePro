"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BarChart3,
  Flag,
  Home,
  Keyboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { useTypePro } from "@/context/TypeProContext";
import { getLevelInfo } from "@/data/achievements";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/test", label: "Typing Test", icon: Keyboard },
  { href: "/race", label: "Race", icon: Flag },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/achievements", label: "Achievements", icon: Award },
  { href: "/statistics", label: "Statistics", icon: BarChart3 },
];

export function Navbar() {
  const pathname = usePathname();
  const { profile, user, signOut, toggleDarkMode, toggleSound, hydrated } = useTypePro();
  const [mobileOpen, setMobileOpen] = useState(false);

  const levelInfo = getLevelInfo(profile.xp);

  return (
    <header className="sticky top-0 z-40 w-full px-3 sm:px-6 pt-3">
      <nav className="mx-auto max-w-7xl glass-card px-3.5 sm:px-5 py-2.5 flex items-center justify-between gap-2.5">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#FBBF24] via-[#F472B6] to-[#8B5CF6] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-[#211B45] dark:text-white">
            Type<span className="text-[#8B5CF6]">Pro</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden lg:flex items-center gap-0.5 bg-[#F7F4FF]/80 dark:bg-[#14102B]/70 p-1 rounded-full border border-[#EDE6FF] dark:border-[#342A66]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-full text-xs xl:text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
                  active
                    ? "bg-[#E9DDFF] dark:bg-[#8B5CF6] text-[#5B21B6] dark:text-white shadow-sm"
                    : "text-[#4C4473] dark:text-purple-200 hover:text-[#211B45] dark:hover:text-white hover:bg-white/70 dark:hover:bg-[#2A2255]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {hydrated && (
            <Link
              href="/achievements"
              title={`Level ${levelInfo.level} — ${levelInfo.title}`}
              className="hidden 2xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#E9DDFF] to-[#FFDCF1] dark:from-[#34286A] dark:to-[#4A255E] text-[#4C1D95] dark:text-purple-100 text-xs font-bold border border-white/70 dark:border-[#4F3E8E] hover:scale-105 transition-transform whitespace-nowrap"
            >
              <span>Lv.{levelInfo.level}</span>
              <span className="text-[#8B5CF6] dark:text-pink-300">• {profile.xp} XP</span>
            </Link>
          )}

          {/* Auth User / Sign In + Roomy Logout Button */}
          {hydrated && user ? (
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/statistics"
                title={`${profile.playerName} (${user.email})`}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F7F4FF] dark:bg-[#282052] border border-[#E9DDFF] dark:border-[#3D3175] hover:bg-[#EFE9FF] dark:hover:bg-[#342A66] transition-colors"
              >
                <span className="text-sm">{user.avatar}</span>
                <span className="text-xs font-bold text-[#211B45] dark:text-white max-w-[95px] truncate">
                  {profile.playerName}
                </span>
              </Link>
              <button
                type="button"
                onClick={signOut}
                title="Logout"
                aria-label="Logout"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FFE4E6] dark:bg-rose-950/60 border border-[#FECDD3] dark:border-rose-800 text-[#E11D48] dark:text-rose-200 text-xs sm:text-sm font-bold whitespace-nowrap shadow-sm hover:bg-[#FECDD3] dark:hover:bg-rose-900/70 transition-all"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white text-xs sm:text-sm font-bold whitespace-nowrap shadow-sm hover:brightness-105 transition-all"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>Sign In</span>
            </Link>
          )}

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={toggleSound}
            aria-label={profile.soundEnabled ? "Mute keyboard sounds" : "Enable keyboard sounds"}
            title={profile.soundEnabled ? "Sound On" : "Sound Muted"}
            className="p-2 rounded-full bg-[#F7F4FF] dark:bg-[#282052] text-[#5B21B6] dark:text-purple-200 border border-[#E9DDFF] dark:border-[#3D3175] hover:scale-105 transition-transform"
          >
            {profile.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Light / Dark Theme Pill */}
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label="Toggle light or dark theme"
            title={profile.darkMode ? "Switch to Pastel Light Theme" : "Switch to Cozy Night Theme"}
            className="flex items-center gap-1 p-1 rounded-full bg-[#F2ECFF] dark:bg-[#282052] border border-[#E5DCFF] dark:border-[#3D3175] transition-colors"
          >
            <span
              className={`p-1.5 rounded-full transition-all ${
                !profile.darkMode
                  ? "bg-white text-[#F59E0B] shadow-sm"
                  : "text-purple-300/60"
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
            </span>
            <span
              className={`p-1.5 rounded-full transition-all ${
                profile.darkMode
                  ? "bg-[#8B5CF6] text-white shadow-sm"
                  : "text-[#8B5CF6]/55"
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
            </span>
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-full bg-[#E9DDFF] dark:bg-[#342A66] text-[#5B21B6] dark:text-white"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden mx-auto max-w-7xl mt-2 glass-card p-3 flex flex-col gap-1.5 animate-pop-in">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-sm font-semibold transition-all ${
                  active
                    ? "bg-[#E9DDFF] dark:bg-[#8B5CF6] text-[#5B21B6] dark:text-white"
                    : "text-[#4C4473] dark:text-purple-200 hover:bg-[#F7F4FF] dark:hover:bg-[#2A2255]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="pt-2 mt-1 border-t border-[#EDE6FF] dark:border-[#342A66]">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  signOut();
                  setMobileOpen(false);
                }}
                className="w-full flex items-center justify-between px-4 py-2.5 rounded-2xl text-sm font-semibold text-[#E11D48] dark:text-rose-200 hover:bg-[#FFF1F2] dark:hover:bg-rose-950/30"
              >
                <span>
                  {user.avatar} {profile.playerName} — Logout
                </span>
                <LogOut className="w-4 h-4" />
              </button>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white text-sm font-bold"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In / Create Account</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

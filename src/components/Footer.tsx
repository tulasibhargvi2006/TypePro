"use client";

import React from "react";
import Link from "next/link";
import { Heart, Keyboard, Sparkles, Zap } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative z-10 mt-16 pb-8 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl glass-card px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#FBBF24] via-[#F472B6] to-[#8B5CF6] flex items-center justify-center shadow-sm">
                <Zap className="w-5 h-5 text-white fill-white" />
              </div>
              <span className="font-display text-xl font-bold text-[#211B45] dark:text-white">
                Type<span className="text-[#8B5CF6]">Pro</span>
              </span>
            </Link>
            <p className="text-sm text-[#5B5380] dark:text-purple-200/80 max-w-md leading-relaxed">
              A playful pastel typing speed arena designed to make daily practice fun. Build speed, sharpen accuracy, race RoboType, and collect every shiny badge!
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-[#F7F4FF] dark:bg-[#282052] text-[#6D28D9] dark:text-purple-200 border border-[#E9DDFF] dark:border-[#3D3175]">
              <Sparkles className="w-3.5 h-3.5 text-[#F472B6]" />
              <span>Cloud Sync Ready • Instant WPM Engine</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-display font-bold text-sm text-[#211B45] dark:text-white">Play & Practice</h4>
            <ul className="space-y-2 text-sm text-[#5B5380] dark:text-purple-200/80">
              <li><Link href="/test" className="hover:text-[#8B5CF6] transition-colors">Typing Speed Test</Link></li>
              <li><Link href="/test?mode=daily" className="hover:text-[#8B5CF6] transition-colors">Daily Challenge</Link></li>
              <li><Link href="/race" className="hover:text-[#8B5CF6] transition-colors">Typing Race vs Bot</Link></li>
              <li><Link href="/results" className="hover:text-[#8B5CF6] transition-colors">Latest Results</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-display font-bold text-sm text-[#211B45] dark:text-white">Account & Progress</h4>
            <ul className="space-y-2 text-sm text-[#5B5380] dark:text-purple-200/80">
              <li><Link href="/login" className="hover:text-[#8B5CF6] transition-colors">Sign In</Link></li>
              <li><Link href="/signup" className="hover:text-[#8B5CF6] transition-colors">Create Account</Link></li>
              <li><Link href="/leaderboard" className="hover:text-[#8B5CF6] transition-colors">Leaderboard</Link></li>
              <li><Link href="/achievements" className="hover:text-[#8B5CF6] transition-colors">Achievements & XP</Link></li>
              <li><Link href="/statistics" className="hover:text-[#8B5CF6] transition-colors">Personal Statistics</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-[#EDE6FF] dark:border-[#342A66] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B6394] dark:text-purple-300/75">
          <div className="flex items-center gap-1.5">
            <Keyboard className="w-3.5 h-3.5 text-[#8B5CF6]" />
            <span>TypePro © {new Date().getFullYear()} — Type Faster. Achieve More.</span>
          </div>
          <div className="flex items-center gap-1">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-[#FB7185] fill-[#FB7185]" />
            <span>and pastel sparkles</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

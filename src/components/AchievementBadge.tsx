"use client";

import React from "react";
import { Crown, Flame, Gem, Lock, Rocket, Star, Target, Trophy, Zap } from "lucide-react";
import { AchievementDef } from "@/types/typepro";

export function AchievementBadgeIcon({
  badgeType,
  colorFrom,
  colorTo,
  unlocked,
  size = "md",
}: {
  badgeType: AchievementDef["badgeType"];
  colorFrom: string;
  colorTo: string;
  unlocked: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const iconSize = size === "lg" ? "w-9 h-9" : size === "sm" ? "w-5 h-5" : "w-7 h-7";
  const boxSize = size === "lg" ? "w-20 h-20" : size === "sm" ? "w-11 h-11" : "w-16 h-16";

  const Icon =
    badgeType === "star"
      ? Star
      : badgeType === "bolt"
      ? Zap
      : badgeType === "flame"
      ? Flame
      : badgeType === "crown"
      ? Crown
      : badgeType === "target"
      ? Target
      : badgeType === "gem"
      ? Gem
      : badgeType === "rocket"
      ? Rocket
      : Trophy;

  return (
    <div className="relative inline-flex items-center justify-center">
      <div
        className={`${boxSize} rounded-full flex items-center justify-center shadow-md border-4 border-white dark:border-[#2A2255] transition-transform duration-300 ${
          unlocked ? "group-hover:scale-110" : "grayscale opacity-65"
        }`}
        style={{
          background: unlocked
            ? `linear-gradient(135deg, ${colorFrom}, ${colorTo})`
            : "linear-gradient(135deg, #CBD5E1, #94A3B8)",
        }}
      >
        <Icon className={`${iconSize} text-white drop-shadow-sm`} />
      </div>
      {!unlocked && (
        <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white dark:bg-[#231C48] border border-[#E2E8F0] dark:border-[#3D3175] flex items-center justify-center shadow-sm">
          <Lock className="w-3 h-3 text-[#64748B]" />
        </span>
      )}
    </div>
  );
}

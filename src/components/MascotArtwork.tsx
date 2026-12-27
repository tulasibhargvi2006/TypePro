"use client";

import React from "react";
import { SparkleStar } from "./PastelDecorations";

interface MascotCardProps {
  variant: "hero" | "celebrate" | "robot";
  speechBubble?: string;
  moodLabel?: string;
  className?: string;
}

export function MascotArtwork({ variant, speechBubble, moodLabel, className = "" }: MascotCardProps) {
  const src =
    variant === "hero"
      ? "/images/hero-cat.jpg"
      : variant === "celebrate"
      ? "/images/celebrate-cat.jpg"
      : "/images/race-robot.jpg";

  const alt =
    variant === "hero"
      ? "TypePro cute cat mascot with purple headphones and RGB keyboard"
      : variant === "celebrate"
      ? "Celebrating TypePro cat mascot cheering"
      : "RoboType cute AI racing robot opponent";

  return (
    <div className={`relative inline-flex flex-col items-center justify-center select-none ${className}`}>
      {/* Soft ambient aura behind mascot */}
      <div
        className="absolute -inset-3 rounded-full blur-2xl opacity-75 pointer-events-none"
        style={{
          background:
            variant === "robot"
              ? "radial-gradient(circle, rgba(189,235,255,0.9) 0%, rgba(233,221,255,0.45) 60%, transparent 100%)"
              : "radial-gradient(circle, rgba(255,220,241,0.85) 0%, rgba(233,221,255,0.65) 55%, rgba(189,235,255,0.4) 100%)",
        }}
      />

      {/* Decorative floating stars & crown */}
      {variant === "hero" && (
        <div className="absolute -top-3 right-6 z-20 animate-float-gentle text-2xl drop-shadow-sm" aria-hidden="true">
          👑
        </div>
      )}
      <SparkleStar size={20} color="#FBBF24" className="absolute -top-2 left-4 z-20 animate-twinkle" />
      <SparkleStar size={16} color="#8B5CF6" className="absolute bottom-4 -right-2 z-20 animate-twinkle" />

      {/* Speech bubble */}
      {speechBubble && (
        <div className="absolute -top-3 -right-2 sm:right-0 z-20 bg-white dark:bg-[#2A2255] border-2 border-[#E9DDFF] dark:border-[#4B3D8F] text-[#211B45] dark:text-white px-3.5 py-1.5 rounded-2xl rounded-bl-sm shadow-card text-xs sm:text-sm font-bold animate-float-gentle">
          {speechBubble}
        </div>
      )}

      {/* Main mascot frame */}
      <div className="relative z-10 overflow-hidden rounded-[32px] border-4 border-white/90 dark:border-[#3D3175] shadow-soft bg-[#F7F4FF] dark:bg-[#231C48]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover animate-float-gentle"
        />
      </div>

      {moodLabel && (
        <span className="relative z-20 -mt-3 px-3 py-1 rounded-full bg-white dark:bg-[#2A2255] border border-[#E9DDFF] dark:border-[#4B3D8F] text-xs font-bold text-[#6D28D9] dark:text-purple-200 shadow-sm">
          {moodLabel}
        </span>
      )}
    </div>
  );
}

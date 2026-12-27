"use client";

import React from "react";

export function SparkleStar({
  className = "",
  color = "#A78BFA",
  size = 20,
}: {
  className?: string;
  color?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z"
        fill={color}
      />
    </svg>
  );
}

export function PastelCloud({
  className = "",
  width = 120,
  opacity = 0.85,
}: {
  className?: string;
  width?: number;
  opacity?: number;
}) {
  const height = Math.round(width * 0.52);
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 120 62"
      fill="none"
      style={{ opacity }}
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M28 54H95C106.046 54 115 45.0457 115 34C115 23.6288 107.105 15.103 97.002 14.1011C93.266 5.80279 84.916 0 75.2 0C63.4892 0 53.7575 8.43106 51.7204 19.5554C49.0645 18.2389 46.0715 17.5 42.9 17.5C31.9095 17.5 23 26.4095 23 37.4C23 38.2825 23.0574 39.1518 23.1686 40.0044C15.7295 40.9163 10 47.2584 10 54.9C10 54.4029 18.0589 54 28 54Z"
        fill="white"
      />
    </svg>
  );
}

export function FloatingDecorations() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Soft pastel clouds */}
      <PastelCloud width={150} className="absolute top-20 left-[4%] animate-float-slow opacity-70 dark:opacity-10" />
      <PastelCloud width={115} className="absolute top-32 right-[6%] animate-float-gentle opacity-75 dark:opacity-10" />
      <PastelCloud width={140} className="hidden lg:block absolute bottom-16 left-[8%] animate-float-gentle opacity-60 dark:opacity-10" />

      {/* Twinkling stars */}
      <SparkleStar size={18} color="#C084FC" className="absolute top-28 left-[22%] animate-twinkle" />
      <SparkleStar size={14} color="#60A5FA" className="absolute top-44 right-[18%] animate-twinkle" />
      <SparkleStar size={22} color="#F472B6" className="hidden md:block absolute bottom-28 right-[12%] animate-twinkle" />
      <SparkleStar size={15} color="#FBBF24" className="hidden md:block absolute top-[55%] left-[5%] animate-twinkle" />

      {/* Pastel floating dots */}
      <div className="absolute top-64 left-[12%] w-3 h-3 rounded-full bg-[#FFDCF1] dark:bg-pink-500/30 animate-float-gentle" />
      <div className="absolute top-48 right-[28%] w-2.5 h-2.5 rounded-full bg-[#BDEBFF] dark:bg-sky-400/30 animate-float-slow" />
      <div className="hidden lg:block absolute bottom-36 left-[28%] w-3.5 h-3.5 rounded-full bg-[#E9DDFF] dark:bg-violet-400/30 animate-float-slow" />
    </div>
  );
}

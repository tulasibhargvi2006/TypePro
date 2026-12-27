"use client";

import React from "react";
import { Lightbulb } from "lucide-react";

const KEY_ROWS = [
  ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "Backspace"],
  ["Tab", "q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]", "\\"],
  ["Caps", "a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'", "Enter"],
  ["Shift", "z", "x", "c", "v", "b", "n", "m", ",", ".", "/", "ShiftR"],
  ["Space"],
];

const FINGER_MAP: Record<string, string> = {
  "`": "Left Pinky",
  "1": "Left Pinky",
  "2": "Left Ring",
  "3": "Left Middle",
  "4": "Left Index",
  "5": "Left Index",
  q: "Left Pinky",
  a: "Left Pinky",
  z: "Left Pinky",
  w: "Left Ring",
  s: "Left Ring",
  x: "Left Ring",
  e: "Left Middle",
  d: "Left Middle",
  c: "Left Middle",
  r: "Left Index",
  f: "Left Index",
  v: "Left Index",
  t: "Left Index",
  g: "Left Index",
  b: "Left Index",
  "6": "Right Index",
  "7": "Right Index",
  y: "Right Index",
  h: "Right Index",
  n: "Right Index",
  u: "Right Index",
  j: "Right Index",
  m: "Right Index",
  "8": "Right Middle",
  i: "Right Middle",
  k: "Right Middle",
  ",": "Right Middle",
  "9": "Right Ring",
  o: "Right Ring",
  l: "Right Ring",
  ".": "Right Ring",
  "0": "Right Pinky",
  "-": "Right Pinky",
  "=": "Right Pinky",
  p: "Right Pinky",
  "[": "Right Pinky",
  "]": "Right Pinky",
  "\\": "Right Pinky",
  ";": "Right Pinky",
  "'": "Right Pinky",
  "/": "Right Pinky",
  " ": "Thumb",
};

const SHIFT_SYMBOL_TO_BASE: Record<string, string> = {
  "!": "1",
  "@": "2",
  "#": "3",
  $: "4",
  "%": "5",
  "^": "6",
  "&": "7",
  "*": "8",
  "(": "9",
  ")": "0",
  _: "-",
  "+": "=",
  "{": "[",
  "}": "]",
  "|": "\\",
  ":": ";",
  '"': "'",
  "<": ",",
  ">": ".",
  "?": "/",
  "~": "`",
};

function getTargetKeyInfo(nextChar: string) {
  if (!nextChar) return { key: "", finger: "Ready", needsShift: false };
  if (nextChar === " ") return { key: "Space", finger: "Either Thumb", needsShift: false };
  const lower = nextChar.toLowerCase();
  const isUpper = nextChar !== lower && /[A-Z]/.test(nextChar);
  const baseKey = SHIFT_SYMBOL_TO_BASE[nextChar] ?? lower;
  const needsShift = isUpper || Boolean(SHIFT_SYMBOL_TO_BASE[nextChar]);
  const finger = FINGER_MAP[baseKey] ?? "Right Pinky";
  return { key: baseKey, finger, needsShift };
}

export function VisualKeyboard({
  nextChar,
  lastPressedKey,
  lastWasError,
}: {
  nextChar: string;
  lastPressedKey: string | null;
  lastWasError: boolean;
}) {
  const { key: targetKey, finger, needsShift } = getTargetKeyInfo(nextChar);
  const displayKeyLabel = nextChar === " " ? "Space" : nextChar || "•";

  return (
    <div className="space-y-3 animate-pop-in">
      {/* Finger Prompt + Pro Tip bar (inspired by reference image 2) */}
      <div className="glass-card px-4 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center min-w-[32px] h-7 px-2 rounded-lg bg-[#E9DDFF] dark:bg-[#3A2E75] text-[#5B21B6] dark:text-purple-100 font-mono font-bold shadow-sm">
            {displayKeyLabel}
          </span>
          <span className="text-[#4C4473] dark:text-purple-200 font-medium">
            Press <strong className="text-[#211B45] dark:text-white">{displayKeyLabel}</strong>
            {needsShift ? " + Shift" : ""} using your{" "}
            <strong className="text-[#8B5CF6]">{finger}</strong>
          </span>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF9C3]/80 dark:bg-amber-900/30 text-[#92400E] dark:text-amber-200 text-xs font-medium">
          <Lightbulb className="w-3.5 h-3.5 text-[#F59E0B]" />
          <span>Pro Tip: Keep your eyes on the text, not your hands!</span>
        </div>
      </div>

      {/* On-screen Pastel Keyboard */}
      <div className="hidden sm:block glass-card p-3.5 select-none">
        <div className="mx-auto max-w-2xl space-y-1.5">
          {KEY_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="flex items-center justify-center gap-1.5">
              {row.map((k) => {
                const label = k === "ShiftR" ? "Shift" : k === "Space" ? "Spacebar" : k;
                const isTarget =
                  (k === "Space" && targetKey === "Space") ||
                  k.toLowerCase() === targetKey.toLowerCase() ||
                  (needsShift && (k === "Shift" || k === "ShiftR"));

                const normalizedLast = lastPressedKey === " " ? "Space" : lastPressedKey?.toLowerCase();
                const isJustPressed =
                  normalizedLast &&
                  ((k === "Space" && normalizedLast === "Space") || k.toLowerCase() === normalizedLast);

                let widthClass = "flex-1 max-w-[40px]";
                if (k === "Backspace" || k === "Enter" || k === "Caps") widthClass = "w-16";
                if (k === "Tab") widthClass = "w-12";
                if (k === "Shift" || k === "ShiftR") widthClass = "w-20";
                if (k === "Space") widthClass = "w-64";

                let keyStyle =
                  "bg-[#F7F4FF] dark:bg-[#27204D] text-[#4C4473] dark:text-purple-200 border-[#E5DCFF] dark:border-[#3D3175]";
                if (isJustPressed) {
                  keyStyle = lastWasError
                    ? "bg-[#FB7185] text-white border-[#F43F5E] scale-95"
                    : "bg-[#34D399] text-white border-[#10B981] scale-95";
                } else if (isTarget) {
                  keyStyle =
                    "bg-gradient-to-b from-[#8B5CF6] to-[#6366F1] text-white border-[#7C3AED] shadow-sm -translate-y-0.5";
                }

                return (
                  <div
                    key={k}
                    className={`${widthClass} h-9 rounded-xl border text-xs font-semibold flex items-center justify-center transition-all duration-100 ${keyStyle}`}
                  >
                    {label}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

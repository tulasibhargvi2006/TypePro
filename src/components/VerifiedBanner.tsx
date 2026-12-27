"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, X } from "lucide-react";

export function VerifiedBanner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (searchParams.get("verified") === "1") {
      setVisible(true);
    }
  }, [searchParams]);

  if (!visible) return null;

  const dismiss = () => {
    setVisible(false);
    router.replace("/", { scroll: false });
  };

  return (
    <div className="mb-5 rounded-3xl bg-gradient-to-r from-[#ECFDF5] via-[#E9DDFF]/70 to-[#BDEBFF]/70 dark:from-emerald-950/60 dark:via-[#2C2159] dark:to-[#1E3557] border border-[#A7F3D0] dark:border-emerald-700 px-5 py-3.5 shadow-sm flex items-center justify-between gap-3 animate-pop-in">
      <div className="flex items-center gap-3 text-sm font-semibold text-[#065F46] dark:text-emerald-200">
        <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
        <span>
          Email verified! Welcome to TypePro—you&apos;re logged in and your scores will sync automatically. 🎉
        </span>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss welcome banner"
        className="p-1 rounded-full hover:bg-white/60 dark:hover:bg-white/10 text-[#065F46] dark:text-emerald-200"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

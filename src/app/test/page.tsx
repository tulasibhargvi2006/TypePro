import React, { Suspense } from "react";
import { TypingEngine } from "@/components/TypingEngine";

export default function TypingTestPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#211B45] dark:text-white">
            Typing Speed Test
          </h1>
          <p className="text-sm text-[#5B5380] dark:text-purple-200/80">
            Click the typing card and start pressing keys—your timer begins automatically!
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="glass-card p-10 text-center text-sm text-[#6B6394]">
            Loading typing engine...
          </div>
        }
      >
        <TypingEngine />
      </Suspense>
    </div>
  );
}

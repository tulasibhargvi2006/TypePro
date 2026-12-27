"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Lock } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg("Supabase is not configured.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setDone(true);
    setTimeout(() => {
      router.push("/");
      router.refresh();
    }, 1400);
  };

  return (
    <div className="mx-auto max-w-md py-8">
      <div className="glass-card p-7 space-y-5">
        <h1 className="font-display text-2xl font-bold text-[#211B45] dark:text-white">
          Set a New Password
        </h1>

        {errorMsg && (
          <div className="rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-3 text-xs text-[#BE123C] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {done ? (
          <div className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] p-4 text-sm text-[#047857] flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>Password updated! Redirecting you home...</span>
          </div>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#4C4473] dark:text-purple-200">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8B5CF6] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#F7F4FF] dark:bg-[#171233] border border-[#E5DCFF] dark:border-[#3D3175] text-sm text-[#211B45] dark:text-white outline-none focus:border-[#8B5CF6]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#4C4473] dark:text-purple-200">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8B5CF6] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Repeat password"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#F7F4FF] dark:bg-[#171233] border border-[#E5DCFF] dark:border-[#3D3175] text-sm text-[#211B45] dark:text-white outline-none focus:border-[#8B5CF6]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gradient w-full py-3 text-sm"
            >
              {loading ? "Saving..." : "Update Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

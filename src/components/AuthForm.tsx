"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Sparkles,
  User,
} from "lucide-react";
import { useTypePro } from "@/context/TypeProContext";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { MascotArtwork } from "@/components/MascotArtwork";

type AuthMode = "login" | "signup" | "forgot" | "verify-sent";

const AVATARS = ["🎧", "🐱", "⚡", "🌟", "🦊", "🚀", "🍓", "💎"];

export function AuthForm({ defaultMode = "login" }: { defaultMode?: "login" | "signup" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, profile, signOut } = useTypePro();
  const { configured } = getSupabaseConfig();

  const [mode, setMode] = useState<AuthMode>(defaultMode);
  const [displayName, setDisplayName] = useState("");
  const [avatar, setAvatar] = useState("🎧");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    const err = searchParams.get("error");
    if (err === "verification_failed") {
      setErrorMsg("That verification link expired or was already used. Please request a fresh one below.");
    } else if (err === "supabase_not_configured") {
      setErrorMsg("Supabase environment variables are not configured yet.");
    }
  }, [searchParams]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = window.setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendCooldown]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setNeedsVerificationEmail(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg("Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local to enable login.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (error) {
      const msg = error.message || "Unable to sign in.";
      if (msg.toLowerCase().includes("email not confirmed")) {
        setNeedsVerificationEmail(email.trim());
        setErrorMsg("Your email isn't verified yet. Click the link in your inbox or resend it below.");
      } else {
        setErrorMsg(msg);
      }
      return;
    }

    router.push("/");
    router.refresh();
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg("Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local to enable sign-up.");
      return;
    }

    setLoading(true);
    const cleanEmail = email.trim();
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          display_name: displayName.trim() || cleanEmail.split("@")[0],
          avatar,
        },
      },
    });
    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    if (data.session) {
      // Email confirmation disabled in Supabase project -> logged in immediately
      router.push("/?verified=1");
      router.refresh();
      return;
    }

    setNeedsVerificationEmail(cleanEmail);
    setResendCooldown(30);
    setMode("verify-sent");
  };

  const handleResendVerification = async () => {
    const targetEmail = (needsVerificationEmail || email).trim();
    if (!targetEmail || resendCooldown > 0) return;

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setLoading(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: targetEmail,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setResendCooldown(30);
    setInfoMsg(`A fresh verification link was sent to ${targetEmail}!`);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg("Supabase environment variables are not configured yet.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setInfoMsg("Password reset link sent! Check your email inbox.");
  };

  if (user) {
    return (
      <div className="mx-auto max-w-xl py-8">
        <div className="glass-card p-8 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#E9DDFF] dark:bg-[#3A2E75] flex items-center justify-center text-3xl border-4 border-white shadow-sm">
            {user.avatar}
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#211B45] dark:text-white">
              Signed in as {profile.playerName}
            </h1>
            <p className="text-sm text-[#5B5380] dark:text-purple-200/80">{user.email}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/test" className="btn-gradient px-6 py-3 text-sm">
              Go to Typing Test →
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="btn-soft px-6 py-3 text-sm inline-flex items-center gap-2 text-[#E11D48] dark:text-rose-200"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl py-4">
      <div className="glass-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative overflow-hidden">
        <div className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#FFDCF1]/60 dark:bg-pink-500/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-[#BDEBFF]/60 dark:bg-sky-500/10 blur-2xl" />

        {/* Left Mascot & Info Panel */}
        <div className="lg:col-span-5 flex flex-col items-center text-center space-y-5 relative z-10">
          <MascotArtwork
            variant={mode === "verify-sent" ? "celebrate" : "hero"}
            speechBubble={
              mode === "verify-sent"
                ? "Check your inbox!"
                : mode === "signup"
                ? "Join TypePro!"
                : "Welcome back!"
            }
            className="w-56 h-56 sm:w-64 sm:h-64"
          />

          <div className="space-y-2 max-w-xs">
            <h2 className="font-display text-2xl font-bold text-[#211B45] dark:text-white">
              Sync Your Typing Journey
            </h2>
            <p className="text-xs sm:text-sm text-[#5B5380] dark:text-purple-200/80 leading-relaxed">
              Save your WPM records, level up your cat mascot across devices, and compete on the real global TypePro leaderboard!
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 relative z-10 space-y-5">
          {!configured && (
            <div className="rounded-2xl bg-[#FEF3C7] dark:bg-amber-950/50 border border-[#FDE68A] dark:border-amber-700 p-3.5 text-xs text-[#92400E] dark:text-amber-200 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
              <div>
                <p className="font-bold">Supabase Setup Needed for Live Emails</p>
                <p className="mt-0.5">
                  Copy <code className="font-mono font-bold">.env.example</code> to{" "}
                  <code className="font-mono font-bold">.env.local</code>, add your Supabase URL &amp; Anon Key, and run{" "}
                  <code className="font-mono font-bold">supabase/schema.sql</code>.
                </p>
              </div>
            </div>
          )}

          {/* Mode Tabs (Login / Sign Up) */}
          {mode !== "verify-sent" && mode !== "forgot" && (
            <div className="inline-flex items-center gap-1 bg-[#F7F4FF] dark:bg-[#14102B]/80 p-1 rounded-full border border-[#EDE6FF] dark:border-[#342A66]">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
                  mode === "login"
                    ? "bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-sm"
                    : "text-[#5B5380] dark:text-purple-200 hover:bg-white/70 dark:hover:bg-[#2A2255]"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
                  mode === "signup"
                    ? "bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-sm"
                    : "text-[#5B5380] dark:text-purple-200 hover:bg-white/70 dark:hover:bg-[#2A2255]"
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {/* Alerts */}
          {errorMsg && (
            <div className="rounded-2xl bg-[#FFF1F2] dark:bg-rose-950/40 border border-[#FECDD3] dark:border-rose-800 p-3.5 text-xs sm:text-sm text-[#BE123C] dark:text-rose-200 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-2 flex-1">
                <p>{errorMsg}</p>
                {needsVerificationEmail && (
                  <button
                    type="button"
                    disabled={resendCooldown > 0 || loading}
                    onClick={handleResendVerification}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-[#2A2255] text-[#6D28D9] dark:text-purple-200 font-bold text-xs shadow-sm disabled:opacity-50"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>
                      {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend Verification Link"}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}

          {infoMsg && (
            <div className="rounded-2xl bg-[#ECFDF5] dark:bg-emerald-950/40 border border-[#A7F3D0] dark:border-emerald-800 p-3.5 text-xs sm:text-sm text-[#047857] dark:text-emerald-200 flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{infoMsg}</span>
            </div>
          )}

          {/* VIEW 1: VERIFICATION SENT */}
          {mode === "verify-sent" && (
            <div className="rounded-3xl bg-[#F7F4FF] dark:bg-[#27204D] border border-[#E9DDFF] dark:border-[#3D3175] p-6 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#8B5CF6] to-[#38BDF8] flex items-center justify-center text-white shadow-sm">
                <Mail className="w-6 h-6" />
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#211B45] dark:text-white">
                Verify Your Email! ✉️
              </h1>
              <p className="text-sm text-[#5B5380] dark:text-purple-200/85 leading-relaxed">
                We sent a verification link to{" "}
                <strong className="text-[#211B45] dark:text-white">{needsVerificationEmail}</strong>.
                Click the <strong>Verify</strong> link in that email to log in directly for the first time! From your next visit onward, simply sign in with your email and password.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={resendCooldown > 0 || loading}
                  onClick={handleResendVerification}
                  className="btn-gradient px-5 py-2.5 text-sm inline-flex items-center gap-2 disabled:opacity-60"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>
                    {resendCooldown > 0 ? `Resend Email (${resendCooldown}s)` : "Resend Verification Email"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setErrorMsg(null);
                  }}
                  className="btn-soft px-5 py-2.5 text-sm"
                >
                  Back to Sign In
                </button>
              </div>
            </div>
          )}

          {/* VIEW 2: LOGIN */}
          {mode === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <h1 className="font-display text-3xl font-bold text-[#211B45] dark:text-white">
                  Sign In to TypePro
                </h1>
                <p className="text-xs sm:text-sm text-[#5B5380] dark:text-purple-200/80 mt-1">
                  Enter your verified email and password to access your synced profile.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#4C4473] dark:text-purple-200">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8B5CF6] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#F7F4FF] dark:bg-[#171233] border border-[#E5DCFF] dark:border-[#3D3175] text-sm text-[#211B45] dark:text-white outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#E9DDFF] dark:focus:ring-[#5B21B6]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#4C4473] dark:text-purple-200">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setErrorMsg(null);
                      setInfoMsg(null);
                    }}
                    className="text-xs font-bold text-[#8B5CF6] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8B5CF6] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-11 pr-11 py-3 rounded-2xl bg-[#F7F4FF] dark:bg-[#171233] border border-[#E5DCFF] dark:border-[#3D3175] text-sm text-[#211B45] dark:text-white outline-none focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#E9DDFF] dark:focus:ring-[#5B21B6]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B6394] hover:text-[#8B5CF6]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-gradient w-full py-3.5 text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <span>{loading ? "Signing In..." : "Sign In"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-center text-xs text-[#6B6394] dark:text-purple-300 pt-1">
                Just browsing?{" "}
                <Link href="/test" className="font-bold text-[#8B5CF6] hover:underline">
                  Continue as Guest →
                </Link>
              </p>
            </form>
          )}

          {/* VIEW 3: SIGN UP */}
          {mode === "signup" && (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div>
                <h1 className="font-display text-3xl font-bold text-[#211B45] dark:text-white">
                  Create Your Account
                </h1>
                <p className="text-xs sm:text-sm text-[#5B5380] dark:text-purple-200/80 mt-1">
                  We&apos;ll send a verification link to your email so you can log in directly.
                </p>
              </div>

              {/* Avatar Picker */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#4C4473] dark:text-purple-200">
                  Choose Your Avatar
                </label>
                <div className="flex flex-wrap gap-2">
                  {AVATARS.map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => setAvatar(a)}
                      className={`w-10 h-10 rounded-2xl text-lg flex items-center justify-center border-2 transition-transform ${
                        avatar === a
                          ? "bg-[#E9DDFF] dark:bg-[#5B21B6] border-[#8B5CF6] scale-110"
                          : "bg-[#F7F4FF] dark:bg-[#171233] border-[#E5DCFF] dark:border-[#3D3175] hover:scale-105"
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#4C4473] dark:text-purple-200">
                    Player Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#8B5CF6] absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      maxLength={18}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="MochiTypist"
                      className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#F7F4FF] dark:bg-[#171233] border border-[#E5DCFF] dark:border-[#3D3175] text-sm text-[#211B45] dark:text-white outline-none focus:border-[#8B5CF6]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#4C4473] dark:text-purple-200">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#8B5CF6] absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#F7F4FF] dark:bg-[#171233] border border-[#E5DCFF] dark:border-[#3D3175] text-sm text-[#211B45] dark:text-white outline-none focus:border-[#8B5CF6]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#4C4473] dark:text-purple-200">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#8B5CF6] absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full pl-11 pr-10 py-3 rounded-2xl bg-[#F7F4FF] dark:bg-[#171233] border border-[#E5DCFF] dark:border-[#3D3175] text-sm text-[#211B45] dark:text-white outline-none focus:border-[#8B5CF6]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B6394] hover:text-[#8B5CF6]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#4C4473] dark:text-purple-200">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#8B5CF6] absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#F7F4FF] dark:bg-[#171233] border border-[#E5DCFF] dark:border-[#3D3175] text-sm text-[#211B45] dark:text-white outline-none focus:border-[#8B5CF6]"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-gradient w-full py-3.5 text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" />
                <span>{loading ? "Sending Verification Email..." : "Create Account & Verify Email"}</span>
              </button>
            </form>
          )}

          {/* VIEW 4: FORGOT PASSWORD */}
          {mode === "forgot" && (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <h1 className="font-display text-3xl font-bold text-[#211B45] dark:text-white">
                  Reset Password
                </h1>
                <p className="text-xs sm:text-sm text-[#5B5380] dark:text-purple-200/80 mt-1">
                  Enter your account email and we&apos;ll send you a secure reset link.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#4C4473] dark:text-purple-200">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8B5CF6] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#F7F4FF] dark:bg-[#171233] border border-[#E5DCFF] dark:border-[#3D3175] text-sm text-[#211B45] dark:text-white outline-none focus:border-[#8B5CF6]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-gradient px-6 py-3 text-sm inline-flex items-center gap-2 disabled:opacity-60"
                >
                  <span>{loading ? "Sending..." : "Send Reset Link"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setErrorMsg(null);
                    setInfoMsg(null);
                  }}
                  className="btn-soft px-5 py-3 text-sm"
                >
                  Back to Sign In
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

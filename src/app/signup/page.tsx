import React, { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="glass-card p-10 text-center text-sm text-[#6B6394]">
          Loading sign up...
        </div>
      }
    >
      <AuthForm defaultMode="signup" />
    </Suspense>
  );
}

import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { EmailOtpType } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/supabase/config";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const nextParam = searchParams.get("next") ?? "/";
  const safeNext = nextParam.startsWith("/") ? nextParam : "/";

  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) {
    return NextResponse.redirect(`${origin}/login?error=supabase_not_configured`);
  }

  const separator = safeNext.includes("?") ? "&" : "?";
  const targetUrl =
    type === "recovery"
      ? `${origin}/reset-password`
      : `${origin}${safeNext}${separator}verified=1`;

  const response = NextResponse.redirect(targetUrl);

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return response;
    }
  }

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) {
      return response;
    }
  }

  return NextResponse.redirect(`${origin}/login?error=verification_failed`);
}

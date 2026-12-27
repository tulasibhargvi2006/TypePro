import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./config";

let cachedClient: ReturnType<typeof createBrowserClient> | null = null;

export function createSupabaseBrowserClient() {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) return null;

  if (!cachedClient) {
    cachedClient = createBrowserClient(url, anonKey);
  }
  return cachedClient;
}

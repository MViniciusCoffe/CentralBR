import { createServerClient } from "@supabase/ssr";
import { stringifySetCookie } from "cookie";

export function createClient(req, res) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Configure them in .env.local.",
    );
  }

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return Object.entries(req.cookies ?? {}).map(([name, value]) => ({
          name,
          value,
        }));
      },
      setAll(cookiesToSet) {
        const existingCookies = res.getHeader("Set-Cookie");
        const responseCookies = Array.isArray(existingCookies)
          ? existingCookies
          : existingCookies
            ? [existingCookies]
            : [];

        res.setHeader("Set-Cookie", [
          ...responseCookies,
          ...cookiesToSet.map(({ name, value, options }) =>
            stringifySetCookie({ name, value, ...options }),
          ),
        ]);
      },
    },
  });
}

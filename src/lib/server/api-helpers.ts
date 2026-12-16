import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/config";

export async function requireAuthenticatedClient() {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return {
      errorResponse: NextResponse.json(
        { error: "Supabase is not configured. Add credentials to .env.local." },
        { status: 503 }
      ),
      supabase: null,
      user: null,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      errorResponse: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      supabase: null,
      user: null,
    };
  }

  return { errorResponse: null, supabase, user };
}

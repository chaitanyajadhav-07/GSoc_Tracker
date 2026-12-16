import { NextResponse } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/config";

export async function GET() {
  const { isConfigured } = getSupabaseEnv();
  return NextResponse.json({
    ok: true,
    service: "gsoc-2027-tracker",
    supabaseConfigured: isConfigured,
    timestamp: new Date().toISOString(),
  });
}

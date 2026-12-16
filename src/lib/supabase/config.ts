export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  const isValidUrl =
    url.startsWith("https://") && !url.includes("your-project-id");
  const isValidKey = anonKey.length > 20 && !anonKey.includes("your-supabase");

  return {
    url,
    anonKey,
    isConfigured: isValidUrl && isValidKey,
  };
}

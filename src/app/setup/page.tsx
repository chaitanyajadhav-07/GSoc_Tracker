import Link from "next/link";
import { ArrowLeft, CheckCircle2, Database, KeyRound, ShieldCheck } from "lucide-react";
import { getSupabaseEnv } from "@/lib/supabase/config";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SetupPage() {
  const { isConfigured } = getSupabaseEnv();

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] py-12 px-4">
      <div className="mx-auto max-w-3xl space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1 text-xs">
            <span
              className={`h-2 w-2 rounded-full ${
                isConfigured ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            {isConfigured
              ? "Supabase credentials detected"
              : "Supabase credentials not configured yet"}
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            Connect Supabase PostgreSQL & Auth
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            No fake local storage fallback is used—your tasks, study sessions, and weekend
            rescheduling history persist directly in PostgreSQL with Row-Level Security.
          </p>
        </div>

        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-4 w-4 text-emerald-500" />
                Step 1: Create a Supabase Project & Run Migration
              </CardTitle>
              <CardDescription>
                Apply the complete schema with UUID keys, indexes, triggers, and RLS policies.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-[var(--muted-foreground)]">
              <p>
                1. Create a free project at{" "}
                <span className="font-mono text-[var(--foreground)]">supabase.com</span>.
              </p>
              <p>
                2. Open <strong>SQL Editor</strong> and run the file{" "}
                <code className="rounded bg-[var(--muted)] px-1.5 py-0.5 text-[var(--foreground)]">
                  supabase/migrations/20270101000000_initial_schema.sql
                </code>
                .
              </p>
              <p>
                3. Under <strong>Authentication → Providers → Email</strong>, ensure Email/Password
                sign-in is enabled.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-blue-500" />
                Step 2: Configure Environment Variables
              </CardTitle>
              <CardDescription>
                Copy .env.example to .env.local (never commit .env.local or service-role keys).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="rounded-lg bg-zinc-950 text-zinc-100 p-4 text-xs overflow-x-auto font-mono">
{`NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
NEXT_PUBLIC_APP_URL=http://localhost:3000`}
              </pre>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-purple-500" />
                Step 3: Restart Dev Server & Sign Up
              </CardTitle>
              <CardDescription>
                Your initial C++ GSoC 2027 profile and 89-day schedule are created automatically.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                RLS guarantees every row is isolated to your auth user ID.
              </div>
              {isConfigured && (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 px-4 py-2 text-xs font-medium"
                >
                  Continue to Login
                </Link>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

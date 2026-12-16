import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  RefreshCw,
  Terminal,
  TrendingUp,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/config";
import { PREPARATION_PHASES } from "@/lib/domain/curriculum";

export default async function HomePage() {
  const { isConfigured } = getSupabaseEnv();

  if (isConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      redirect("/dashboard");
    }
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col">
      <header className="border-b border-[var(--border)] bg-[var(--card)]/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 flex items-center justify-center">
              <Terminal className="h-4 w-4" />
            </div>
            <span className="font-semibold text-sm tracking-tight">
              GSoC 2027 Preparation Tracker
            </span>
          </div>
          <div className="flex items-center gap-2">
            {!isConfigured && (
              <Link
                href="/setup"
                className="text-xs font-medium px-3 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300"
              >
                Setup Required
              </Link>
            )}
            <Link
              href={isConfigured ? "/login" : "/setup"}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 px-3.5 py-1.5 text-xs font-medium hover:opacity-90 transition-opacity"
            >
              Open Workspace
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-12 sm:py-16 space-y-14">
        <section className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1 text-xs text-[var(--muted-foreground)]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Jan 1, 2027 – Mar 30, 2027 • C++ / Open Source Track • Asia/Kolkata
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
            Day-by-day execution for{" "}
            <span className="text-emerald-600 dark:text-emerald-400">
              Google Summer of Code 2027
            </span>
          </h1>
          <p className="text-base text-[var(--muted-foreground)] leading-relaxed">
            A persistent C++ & open-source preparation system featuring an 89-day structured
            curriculum, an automatic weekend recovery rescheduler (Saturday-first, 4h/day
            capacity), live study timer, monthly calendar, and deep analytics.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href={isConfigured ? "/login" : "/setup"}
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 px-5 py-2.5 text-sm font-medium hover:opacity-90 transition-opacity"
            >
              {isConfigured ? "Sign in / Create Account" : "Configure Supabase First"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/setup"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-sm font-medium hover:bg-[var(--muted)] transition-colors"
            >
              Deployment & DB Guide
            </Link>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: CheckCircle2,
              title: "89-Day Structured Plan",
              desc: "2 hours/day across Modern C++, STL, CMake, GDB, GoogleTest, org exploration, PRs, and proposal prep.",
            },
            {
              icon: RefreshCw,
              title: "Weekend Recovery Engine",
              desc: "Automatically moves missed weekday tasks to Saturday (4h) then Sunday (4h) without losing history.",
            },
            {
              icon: CalendarDays,
              title: "Interactive Calendar",
              desc: "Color-coded completion, pending, in-progress, and rescheduled badges with drag-free manual moving.",
            },
            {
              icon: TrendingUp,
              title: "Accurate Analytics",
              desc: "Study streaks, subject completion, study timer logs, and RFC-4180 CSV progress exports.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-2.5"
            >
              <item.icon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-sm font-semibold">{item.title}</h2>
              <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">
              5-Phase Preparation Roadmap
            </h2>
            <span className="text-xs text-[var(--muted-foreground)] inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> 14 hrs / week target
            </span>
          </div>
          <div className="grid gap-3 md:grid-cols-5">
            {PREPARATION_PHASES.map((phase) => (
              <div
                key={phase.phase_number}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-2"
              >
                <div className="text-[11px] font-mono text-[var(--muted-foreground)]">
                  {phase.start_date} → {phase.end_date}
                </div>
                <div className="text-sm font-semibold">{phase.name}</div>
                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                  {phase.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

# GSoC 2027 Preparation Tracker

A production-ready, full-stack daily preparation tracker for **Google Summer of Code 2027** (C++ / Open Source track, **January 1, 2027 – March 30, 2027**), built with **Next.js (App Router + TypeScript)**, **Tailwind CSS**, **Recharts**, **Lucide Icons**, and **Supabase (PostgreSQL + Auth + Row-Level Security)**.

## Key Features

- **89-Day Structured Curriculum (Jan 1 – Mar 30, 2027)**:
  - **Phase 1 (Jan 1–31)**: Modern C++20, STL, RAII, smart pointers, move semantics, DSA, Git/GitHub, Linux, CMake, GDB, GoogleTest, and a C++20 mini-project.
  - **Phase 2 (Feb 1–17)**: Organization exploration across target C++ ecosystems (KDE, Blender, FreeCAD, LLVM, CGAL, GNU Radio — exploration targets, not confirmed GSoC 2027 organizations).
  - **Phase 3 (Feb 18–28)**: Reviewing officially announced organizations, project ideas, repo architecture, and starter issues.
  - **Phase 4 (Mar 1–14)**: Local builds, beginner-friendly fixes, pull requests, community engagement, and mentor outreach.
  - **Phase 5 (Mar 15–30)**: Proposal drafting, deliverables, week-by-week timeline, mentor feedback, and final submission.
- **Automatic Weekend Rescheduling Engine (`Asia/Kolkata` timezone-aware)**:
  - Detects overdue weekday tasks while preserving `original_scheduled_date` and `task_completion_history`.
  - Allocates tasks to **Saturday first (max 4 hours / 240 min)**, then **Sunday (max 4 hours / 240 min)**.
  - Surfaces >8h overflow tasks for manual date assignment.
  - Prevents duplicate rescheduling records (`uq_reschedule_task_transition` & `uq_reschedule_task_auto_weekend` DB indexes + engine guards).
  - Flags tasks left unfinished after Sunday for an explicit next-week decision.
- **Dashboard, Day-Wise Planner, Monthly Calendar, Weekend Recovery, Analytics & Settings**:
  - Live Study Session Timer persisted to `study_sessions`.
  - Task notes, custom tasks, filtering, search, dark/light mode, daily streak, deadline countdown, CSV export, and confirmed schedule reset.

## Architecture & Deployment Choice

- **Vercel (Next.js App Router)** + **Supabase (Hosted PostgreSQL + Auth)**:
  - Single Next.js deployment handles both UI and authenticated API routes/Server Actions.
  - A separate Render backend/worker is **not required** because rescheduling runs deterministically on demand (`POST /api/reschedule/auto`) and is protected by Supabase Auth + PostgreSQL RLS.

## Local Development Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Provision Supabase Database & Auth

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard and execute:
   - `supabase/migrations/20270101000000_initial_schema.sql`
3. In **Authentication → Providers → Email**, ensure Email/Password authentication is enabled.
4. In **Authentication → URL Configuration**, add:
   - Site URL: `http://localhost:3000`
   - Redirect URL: `http://localhost:3000/auth/callback`

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase project URL and public anon key (never expose service-role keys or database passwords in frontend code):

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Run Locally & Verify

```bash
npm run typecheck
npm test
npm run dev
```

> **Windows Smart App Control note**: If Windows Application Control blocks native `.node` SWC binaries (`next-swc.win32-x64-msvc.node`), this project includes `@next/swc-wasm-nodejs` in `devDependencies`. Set `NEXT_TEST_WASM_DIR` to `node_modules\@next\swc-wasm-nodejs` in PowerShell before running `npm run dev` or `npm run build`:
> ```powershell
> $env:NEXT_TEST_WASM_DIR="$PWD\node_modules\@next\swc-wasm-nodejs"
> npm run dev
> ```

Open `http://localhost:3000`, create your account on `/login`, and your 89-day GSoC 2027 schedule is automatically seeded.

## Production Deployment (Vercel + Supabase)

1. Push the `gsoc-2027-tracker` directory to a GitHub repository.
2. Import the repository into [vercel.com](https://vercel.com) (set Root Directory to `gsoc-2027-tracker` if in a monorepo).
3. Add Environment Variables in Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL` (your `https://your-app.vercel.app` URL)
4. In Supabase **Authentication → URL Configuration**, add your production Vercel URL and `https://your-app.vercel.app/auth/callback`.
5. Deploy!

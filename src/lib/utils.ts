import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { TaskPriority, TaskStatus } from "./types/database";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMinutes(totalMinutes: number): string {
  if (totalMinutes <= 0) return "0m";
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export const STATUS_META: Record<
  TaskStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  completed: {
    label: "Completed",
    badgeClass:
      "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    dotClass: "bg-emerald-500",
  },
  not_started: {
    label: "Pending",
    badgeClass:
      "bg-orange-500/12 text-orange-700 dark:text-orange-300 border-orange-500/30",
    dotClass: "bg-orange-500",
  },
  in_progress: {
    label: "In Progress",
    badgeClass:
      "bg-blue-500/12 text-blue-700 dark:text-blue-300 border-blue-500/30",
    dotClass: "bg-blue-500",
  },
  rescheduled: {
    label: "Rescheduled",
    badgeClass:
      "bg-purple-500/12 text-purple-700 dark:text-purple-300 border-purple-500/30",
    dotClass: "bg-purple-500",
  },
};

export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; badgeClass: string }
> = {
  critical: {
    label: "Critical",
    badgeClass:
      "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/30",
  },
  high: {
    label: "High",
    badgeClass:
      "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30",
  },
  medium: {
    label: "Medium",
    badgeClass:
      "bg-zinc-500/12 text-zinc-700 dark:text-zinc-300 border-zinc-500/30",
  },
  low: {
    label: "Low",
    badgeClass:
      "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20",
  },
};

export const TOPIC_OPTIONS = [
  "Modern C++",
  "Data Structures and Algorithms",
  "Git and GitHub",
  "Linux and terminal",
  "CMake and build systems",
  "Debugging using GDB",
  "Unit testing using GoogleTest",
  "Open-source contribution",
  "Exploring GSoC organizations",
  "Project proposal preparation",
] as const;

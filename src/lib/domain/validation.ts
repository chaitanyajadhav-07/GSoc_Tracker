import { z } from "zod";

export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format");

export const taskStatusSchema = z.enum([
  "not_started",
  "in_progress",
  "completed",
  "rescheduled",
]);

export const taskPrioritySchema = z.enum(["low", "medium", "high", "critical"]);

export const createTaskSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(160),
  description: z.string().trim().max(2000).default(""),
  topic: z.string().trim().min(2).max(100),
  category: z.string().trim().min(2).max(80),
  scheduled_date: dateSchema,
  estimated_minutes: z.coerce.number().int().min(5).max(480),
  priority: taskPrioritySchema.default("medium"),
  status: taskStatusSchema.default("not_started"),
  notes: z.string().trim().max(4000).optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  description: z.string().trim().max(2000).optional(),
  topic: z.string().trim().min(2).max(100).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  scheduled_date: dateSchema.optional(),
  estimated_minutes: z.coerce.number().int().min(5).max(480).optional(),
  actual_minutes: z.coerce.number().int().min(0).max(1440).optional(),
  priority: taskPrioritySchema.optional(),
  status: taskStatusSchema.optional(),
  notes: z.string().max(4000).optional(),
  reschedule_reason: z.string().trim().max(300).optional(),
  action: z
    .enum(["complete", "start", "reopen", "not_completed", "manual_move"])
    .optional(),
});

export const autoRescheduleSchema = z.object({
  referenceDate: dateSchema.optional(),
  taskIds: z.array(z.string().uuid()).optional(),
  reason: z.string().trim().max(300).optional(),
  allowNextWeekAfterSunday: z.boolean().optional(),
});

export const studySessionSchema = z.object({
  task_id: z.string().uuid().nullable().optional(),
  started_at: z.string().datetime(),
  ended_at: z.string().datetime(),
  duration_minutes: z.coerce.number().int().min(1).max(720),
  session_date: dateSchema,
  notes: z.string().trim().max(1000).optional(),
});

export const updateSettingsSchema = z.object({
  daily_study_target_minutes: z.coerce.number().int().min(30).max(720).optional(),
  weekly_study_target_minutes: z.coerce.number().int().min(60).max(5040).optional(),
  timezone: z.string().trim().min(3).max(80).optional(),
  interests: z.string().trim().max(500).optional(),
  theme: z.enum(["light", "dark", "system"]).optional(),
  saturday_capacity_minutes: z.coerce.number().int().min(60).max(480).optional(),
  sunday_capacity_minutes: z.coerce.number().int().min(60).max(480).optional(),
  weekly_goal_tasks: z.coerce.number().int().min(1).max(60).optional(),
  daily_reminder_enabled: z.boolean().optional(),
  daily_reminder_time: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Time must be HH:MM")
    .optional(),
  weekend_recovery_alerts: z.boolean().optional(),
  auto_reschedule_prompt: z.boolean().optional(),
});

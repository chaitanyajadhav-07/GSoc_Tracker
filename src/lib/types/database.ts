export type TaskStatus = "not_started" | "in_progress" | "completed" | "rescheduled";
export type TaskPriority = "low" | "medium" | "high" | "critical";
export type RescheduleActor = "auto" | "manual";

export interface UserProfile {
  id: string;
  user_id: string;
  goal: string;
  start_date: string; // YYYY-MM-DD
  target_deadline: string; // YYYY-MM-DD
  programming_language: string;
  current_level: string;
  github_experience: string;
  interests: string;
  daily_study_target_minutes: number;
  weekly_study_target_minutes: number;
  timezone: string;
  focus_topics: string[];
  schedule_initialized: boolean;
  created_at: string;
  updated_at: string;
}

export interface PreparationPhase {
  id: string;
  user_id: string;
  phase_number: number;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  created_at: string;
  updated_at: string;
}

export interface TaskRecord {
  id: string;
  user_id: string;
  phase_id: string | null;
  seed_key: string | null;
  title: string;
  description: string;
  topic: string;
  category: string;
  scheduled_date: string; // YYYY-MM-DD
  original_scheduled_date: string; // YYYY-MM-DD
  day_of_week: string;
  estimated_minutes: number;
  actual_minutes: number;
  priority: TaskPriority;
  status: TaskStatus;
  is_custom: boolean;
  is_rescheduled: boolean;
  reschedule_count: number;
  last_rescheduled_weekend: string | null;
  notes: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskCompletionHistory {
  id: string;
  user_id: string;
  task_id: string;
  event_type: "completed" | "reopened" | "in_progress";
  completed_on_date: string;
  was_rescheduled: boolean;
  minutes_logged: number;
  recorded_at: string;
}

export interface TaskReschedulingHistory {
  id: string;
  user_id: string;
  task_id: string;
  from_date: string;
  to_date: string;
  reason: string;
  rescheduled_by: RescheduleActor;
  weekend_key: string | null;
  rescheduled_at: string;
}

export interface StudySession {
  id: string;
  user_id: string;
  task_id: string | null;
  started_at: string;
  ended_at: string | null;
  duration_minutes: number;
  session_date: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface UserSettings {
  id: string;
  user_id: string;
  theme: "light" | "dark" | "system";
  saturday_capacity_minutes: number;
  sunday_capacity_minutes: number;
  weekly_goal_tasks: number;
  daily_reminder_enabled: boolean;
  daily_reminder_time: string;
  weekend_recovery_alerts: boolean;
  auto_reschedule_prompt: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceSnapshot {
  profile: UserProfile;
  settings: UserSettings;
  phases: PreparationPhase[];
  tasks: TaskRecord[];
  completionHistory: TaskCompletionHistory[];
  reschedulingHistory: TaskReschedulingHistory[];
  studySessions: StudySession[];
  todayDate: string;
}

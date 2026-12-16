"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import {
  AlertTriangle,
  Bell,
  Download,
  RotateCcw,
  Save,
  UserCheck,
} from "lucide-react";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/input";

export default function SettingsPage() {
  const { snapshot, saveSettings, resetSchedule, isMutating } = useWorkspace();
  const { setTheme } = useTheme();

  const [dailyMinutes, setDailyMinutes] = React.useState(
    snapshot.profile.daily_study_target_minutes
  );
  const [weeklyMinutes, setWeeklyMinutes] = React.useState(
    snapshot.profile.weekly_study_target_minutes
  );
  const [timezone, setTimezone] = React.useState(snapshot.profile.timezone);
  const [interests, setInterests] = React.useState(snapshot.profile.interests);
  const [satCap, setSatCap] = React.useState(
    snapshot.settings.saturday_capacity_minutes
  );
  const [sunCap, setSunCap] = React.useState(
    snapshot.settings.sunday_capacity_minutes
  );
  const [weeklyGoalTasks, setWeeklyGoalTasks] = React.useState(
    snapshot.settings.weekly_goal_tasks
  );
  const [themePref, setThemePref] = React.useState(snapshot.settings.theme);
  const [dailyReminder, setDailyReminder] = React.useState(
    snapshot.settings.daily_reminder_enabled
  );
  const [reminderTime, setReminderTime] = React.useState(
    snapshot.settings.daily_reminder_time
  );
  const [weekendAlerts, setWeekendAlerts] = React.useState(
    snapshot.settings.weekend_recovery_alerts
  );
  const [autoPrompt, setAutoPrompt] = React.useState(
    snapshot.settings.auto_reschedule_prompt
  );
  const [resetConfirmOpen, setResetConfirmOpen] = React.useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setTheme(themePref);
    await saveSettings({
      daily_study_target_minutes: Number(dailyMinutes),
      weekly_study_target_minutes: Number(weeklyMinutes),
      timezone,
      interests,
      saturday_capacity_minutes: Number(satCap),
      sunday_capacity_minutes: Number(sunCap),
      weekly_goal_tasks: Number(weeklyGoalTasks),
      theme: themePref,
      daily_reminder_enabled: dailyReminder,
      daily_reminder_time: reminderTime,
      weekend_recovery_alerts: weekendAlerts,
      auto_reschedule_prompt: autoPrompt,
    });
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Settings &amp; Preparation Profile
        </h1>
        <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
          Manage study targets, weekend capacity, notifications, CSV exports, and schedule reset
        </p>
      </div>

      {/* Initial Profile Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-emerald-500" />
            Preparation Profile
          </CardTitle>
          <CardDescription>
            Baseline configuration for your Google Summer of Code 2027 journey
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          <div>
            <div className="text-[var(--muted-foreground)]">Goal</div>
            <div className="font-semibold">{snapshot.profile.goal}</div>
          </div>
          <div>
            <div className="text-[var(--muted-foreground)]">Timeline</div>
            <div className="font-mono font-semibold">
              {snapshot.profile.start_date} → {snapshot.profile.target_deadline}
            </div>
          </div>
          <div>
            <div className="text-[var(--muted-foreground)]">Primary Language</div>
            <div className="font-semibold">
              {snapshot.profile.programming_language} ({snapshot.profile.current_level})
            </div>
          </div>
          <div>
            <div className="text-[var(--muted-foreground)]">GitHub Experience</div>
            <div className="font-semibold">{snapshot.profile.github_experience}</div>
          </div>
          <div className="sm:col-span-2">
            <div className="text-[var(--muted-foreground)]">Focus Areas</div>
            <div className="font-medium">
              {snapshot.profile.focus_topics.join(" • ")}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Editable Study & Notification Settings */}
      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Study Targets &amp; Weekend Capacity</CardTitle>
            <CardDescription>
              Customize daily study targets, weekend recovery limits, and timezone
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium">
                Daily Study Target (minutes)
              </label>
              <Input
                type="number"
                min={30}
                max={720}
                value={dailyMinutes}
                onChange={(e) => setDailyMinutes(Number(e.target.value))}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">
                Weekly Study Target (minutes)
              </label>
              <Input
                type="number"
                min={60}
                max={5040}
                value={weeklyMinutes}
                onChange={(e) => setWeeklyMinutes(Number(e.target.value))}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">
                Saturday Max Capacity (minutes, default 240 = 4h)
              </label>
              <Input
                type="number"
                min={60}
                max={480}
                value={satCap}
                onChange={(e) => setSatCap(Number(e.target.value))}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">
                Sunday Max Capacity (minutes, default 240 = 4h)
              </label>
              <Input
                type="number"
                min={60}
                max={480}
                value={sunCap}
                onChange={(e) => setSunCap(Number(e.target.value))}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Weekly Task Goal</label>
              <Input
                type="number"
                min={1}
                max={60}
                value={weeklyGoalTasks}
                onChange={(e) => setWeeklyGoalTasks(Number(e.target.value))}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Timezone</label>
              <Select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York</option>
                <option value="Europe/London">Europe/London</option>
                <option value="Asia/Tokyo">Asia/Tokyo</option>
              </Select>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-medium">Interests</label>
              <Input
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Appearance Theme</label>
              <Select
                value={themePref}
                onChange={(e) =>
                  setThemePref(e.target.value as "light" | "dark" | "system")
                }
              >
                <option value="system">System Default</option>
                <option value="light">Light Mode</option>
                <option value="dark">Dark Mode</option>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-blue-500" />
              Notification Preferences
            </CardTitle>
            <CardDescription>
              Control study reminders and weekend recovery prompts
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <label className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] p-3 cursor-pointer">
              <div>
                <div className="font-medium">Daily Study Reminder</div>
                <div className="text-[var(--muted-foreground)]">
                  Target reminder time for daily 2-hour C++ study block
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="h-8 w-28"
                />
                <input
                  type="checkbox"
                  checked={dailyReminder}
                  onChange={(e) => setDailyReminder(e.target.checked)}
                  className="h-4 w-4"
                />
              </div>
            </label>

            <label className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] p-3 cursor-pointer">
              <div>
                <div className="font-medium">Weekend Recovery Alerts</div>
                <div className="text-[var(--muted-foreground)]">
                  Highlight overdue weekday tasks ready for Saturday/Sunday allocation
                </div>
              </div>
              <input
                type="checkbox"
                checked={weekendAlerts}
                onChange={(e) => setWeekendAlerts(e.target.checked)}
                className="h-4 w-4"
              />
            </label>

            <label className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] p-3 cursor-pointer">
              <div>
                <div className="font-medium">Auto-Reschedule Prompt on Incomplete</div>
                <div className="text-[var(--muted-foreground)]">
                  Ask to move tasks to the weekend when marked Not Completed
                </div>
              </div>
              <input
                type="checkbox"
                checked={autoPrompt}
                onChange={(e) => setAutoPrompt(e.target.checked)}
                className="h-4 w-4"
              />
            </label>

            <div className="pt-2 flex justify-end">
              <Button type="submit" disabled={isMutating}>
                <Save className="h-4 w-4" />
                {isMutating ? "Saving..." : "Save Settings"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

      {/* Data Export & Schedule Reset */}
      <Card>
        <CardHeader>
          <CardTitle>Data Export &amp; Schedule Reset</CardTitle>
          <CardDescription>
            Download a full CSV backup or reset your 89-day preparation schedule
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          <a
            href="/api/export/csv"
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-xs font-medium hover:bg-[var(--muted)]"
          >
            <Download className="h-4 w-4" />
            Export Progress to CSV
          </a>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => setResetConfirmOpen(true)}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Schedule
          </Button>
        </CardContent>
      </Card>

      {/* Reset Confirmation Dialog */}
      <Dialog open={resetConfirmOpen} onOpenChange={setResetConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertTriangle className="h-4 w-4" />
              Reset Entire Preparation Schedule?
            </DialogTitle>
            <DialogDescription>
              This deletes your current tasks, custom tasks, completion history,
              rescheduling history, and study timer logs, then restores the fresh 89-day
              GSoC 2027 plan (Jan 1 – Mar 30, 2027). Export CSV first if you want a backup.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setResetConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={isMutating}
              onClick={async () => {
                const ok = await resetSchedule();
                if (ok) setResetConfirmOpen(false);
              }}
            >
              {isMutating ? "Resetting..." : "Confirm Reset"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

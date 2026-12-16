"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardMetrics } from "@/lib/domain/analytics";

export function DailyCompletionChart({
  data,
}: {
  data: DashboardMetrics["analytics"]["dailyCompletionSeries"];
}) {
  const recent = data.slice(-21);
  if (recent.length === 0) {
    return (
      <div className="h-60 flex items-center justify-center text-xs text-[var(--muted-foreground)]">
        No daily task data yet.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={recent} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--card)",
              borderColor: "var(--border)",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "11px" }} />
          <Bar dataKey="completed" name="Completed" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
          <Bar dataKey="pending" name="Pending" stackId="a" fill="#f97316" />
          <Bar dataKey="rescheduled" name="Rescheduled" stackId="a" fill="#a855f7" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WeeklyProductivityChart({
  data,
}: {
  data: DashboardMetrics["analytics"]["weeklyProductivitySeries"];
}) {
  if (data.length === 0) {
    return (
      <div className="h-60 flex items-center justify-center text-xs text-[var(--muted-foreground)]">
        No weekly schedule data yet.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="weekLabel" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
          <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} unit="h" />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--card)",
              borderColor: "var(--border)",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "11px" }} />
          <Bar dataKey="plannedHours" name="Planned (h)" fill="#64748b" radius={[4, 4, 0, 0]} />
          <Bar dataKey="completedHours" name="Completed (h)" fill="#10b981" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SubjectProgressChart({
  data,
}: {
  data: DashboardMetrics["subjectProgress"];
}) {
  const chartData = data.map((item) => ({
    topic:
      item.topic.length > 18 ? `${item.topic.slice(0, 16)}…` : item.topic,
    fullTopic: item.topic,
    completionPct: item.completionPct,
    completedTasks: item.completedTasks,
    totalTasks: item.totalTasks,
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            type="number"
            domain={[0, 100]}
            unit="%"
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          />
          <YAxis
            type="category"
            dataKey="topic"
            width={130}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--card)",
              borderColor: "var(--border)",
              borderRadius: "8px",
              fontSize: "12px",
            }}
            formatter={(value) => [`${value}%`, "Completion"]}
          />
          <Bar dataKey="completionPct" name="Completion %" fill="#3b82f6" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CompletedVsPendingPie({
  completed,
  inProgress,
  pending,
  rescheduled,
}: {
  completed: number;
  inProgress: number;
  pending: number;
  rescheduled: number;
}) {
  const rawPendingOnly = Math.max(0, pending - inProgress - rescheduled);
  const data = [
    { name: "Completed", value: completed, color: "#10b981" },
    { name: "In Progress", value: inProgress, color: "#3b82f6" },
    { name: "Rescheduled", value: rescheduled, color: "#a855f7" },
    { name: "Pending", value: rawPendingOnly, color: "#f97316" },
  ].filter((d) => d.value > 0);

  if (data.length === 0) {
    return (
      <div className="h-60 flex items-center justify-center text-xs text-[var(--muted-foreground)]">
        No tasks available.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={82}
            paddingAngle={3}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--card)",
              borderColor: "var(--border)",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "11px" }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StudyHoursOverTimeChart({
  data,
}: {
  data: DashboardMetrics["analytics"]["studyHoursOverTime"];
}) {
  if (data.length === 0) {
    return (
      <div className="h-60 flex items-center justify-center text-xs text-[var(--muted-foreground)]">
        Complete tasks or log study sessions to see hours over time.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="label" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
          <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} unit="h" />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--card)",
              borderColor: "var(--border)",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "11px" }} />
          <Area
            type="monotone"
            dataKey="cumulativeHours"
            name="Cumulative Hours"
            stroke="#10b981"
            fill="#10b981"
            fillOpacity={0.18}
          />
          <Area
            type="monotone"
            dataKey="dailyHours"
            name="Daily Hours"
            stroke="#3b82f6"
            fill="#3b82f6"
            fillOpacity={0.15}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

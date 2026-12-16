import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  GSOC_DEADLINE_DATE,
  GSOC_START_DATE,
  PREPARATION_PHASES,
  generatePreparationSchedule,
} from "../lib/domain/curriculum";
import { enumerateDates, isWeekendDate } from "../lib/domain/timezone";

describe("89-day GSoC 2027 Curriculum Generator", () => {
  it("covers every single calendar day from Jan 1, 2027 to Mar 30, 2027 (89 days)", () => {
    const tasks = generatePreparationSchedule();
    const expectedDates = enumerateDates(GSOC_START_DATE, GSOC_DEADLINE_DATE);
    assert.equal(expectedDates.length, 89);

    const coveredDates = new Set(tasks.map((t) => t.scheduled_date));
    assert.equal(coveredDates.size, 89);
    for (const dateStr of expectedDates) {
      assert.equal(coveredDates.has(dateStr), true);
    }
  });

  it("includes all 5 required preparation phases with contiguous date ranges", () => {
    assert.equal(PREPARATION_PHASES.length, 5);
    assert.equal(PREPARATION_PHASES[0].start_date, "2027-01-01");
    assert.equal(PREPARATION_PHASES[0].end_date, "2027-01-31");
    assert.equal(PREPARATION_PHASES[1].start_date, "2027-02-01");
    assert.equal(PREPARATION_PHASES[1].end_date, "2027-02-17");
    assert.equal(PREPARATION_PHASES[2].start_date, "2027-02-18");
    assert.equal(PREPARATION_PHASES[2].end_date, "2027-02-28");
    assert.equal(PREPARATION_PHASES[3].start_date, "2027-03-01");
    assert.equal(PREPARATION_PHASES[3].end_date, "2027-03-14");
    assert.equal(PREPARATION_PHASES[4].start_date, "2027-03-15");
    assert.equal(PREPARATION_PHASES[4].end_date, "2027-03-30");
  });

  it("keeps daily workload realistic (~2h on weekdays, lighter review/project on weekends)", () => {
    const tasks = generatePreparationSchedule();
    const minutesByDate = new Map<string, number>();

    for (const task of tasks) {
      minutesByDate.set(
        task.scheduled_date,
        (minutesByDate.get(task.scheduled_date) ?? 0) + task.estimated_minutes
      );
      assert.ok(task.seed_key);
      assert.equal(task.original_scheduled_date, task.scheduled_date);
      assert.ok(task.description.length > 20);
    }

    for (const [dateStr, totalMins] of minutesByDate.entries()) {
      if (isWeekendDate(dateStr)) {
        assert.ok(totalMins >= 60 && totalMins <= 120, `Weekend ${dateStr} had ${totalMins}m`);
      } else {
        assert.ok(totalMins >= 90 && totalMins <= 135, `Weekday ${dateStr} had ${totalMins}m`);
      }
    }
  });

  it("covers all 10 required preparation topics and all 6 Phase 2 exploration orgs", () => {
    const tasks = generatePreparationSchedule();
    const topics = new Set(tasks.map((t) => t.topic));
    const requiredTopics = [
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
    ];
    for (const topic of requiredTopics) {
      assert.equal(topics.has(topic), true, `Missing topic ${topic}`);
    }

    const phase2Text = tasks
      .filter((t) => t.phase_number === 2)
      .map((t) => `${t.title} ${t.description}`)
      .join(" ");
    for (const org of ["KDE", "Blender", "FreeCAD", "LLVM", "CGAL", "GNU Radio"]) {
      assert.ok(phase2Text.includes(org), `Missing Phase 2 org ${org}`);
    }
  });
});

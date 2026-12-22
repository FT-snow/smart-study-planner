"use client";

import { useState } from "react";
import { formatMinutes } from "@/lib/format";

/** The same four tasks SamplePlanBootstrap.java creates on first launch. */
const sampleTasks = [
  { title: "Review constructors and object setup", subject: "Java OOP", color: "blue", minutes: 35, when: "Tomorrow" },
  { title: "Finish induction practice set", subject: "Discrete Mathematics", color: "gold", minutes: 45, when: "In 2 days" },
  { title: "Summarize Newton's laws", subject: "Physics", color: "green", minutes: 30, when: "In 3 days" },
  { title: "Draft the assignment outline", subject: "Academic Writing", color: "violet", minutes: 25, when: "In 4 days" },
];

export function SamplePlan() {
  const [done, setDone] = useState<string[]>([]);
  const openMinutes = sampleTasks.filter((task) => !done.includes(task.title)).reduce((sum, task) => sum + task.minutes, 0);

  return (
    <div className="panel sample-plan" data-ui>
      <div className="panel-heading">
        <h2>The sample plan</h2>
        <span className="panel-count" aria-live="polite">{openMinutes === 0 ? "All done" : `${formatMinutes(openMinutes)} left`}</span>
      </div>
      <ul className="check-list">
        {sampleTasks.map((task) => (
          <li className="check-row" key={task.title}>
            <label className="check-label">
              <input
                type="checkbox"
                checked={done.includes(task.title)}
                onChange={() => setDone(done.includes(task.title) ? done.filter((title) => title !== task.title) : [...done, task.title])}
              />
              <span className="check-title">{task.title}</span>
            </label>
            <p className="check-meta">
              <span className="subject-label"><span className={`subject-swatch swatch-${task.color}`} aria-hidden="true" />{task.subject}</span>
              <span>{task.minutes} min</span>
            </p>
            <p className="check-when"><span>{task.when}</span></p>
          </li>
        ))}
      </ul>
      <p className="fine-print">Try ticking one off. Nothing is saved here.</p>
    </div>
  );
}

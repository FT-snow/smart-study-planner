"use client";

import { useRef } from "react";
import { CheckRow } from "@/components/planner/check-row";
import type { Mutate } from "@/components/planner/planner-app";
import { SubjectLabel, SubjectOptions } from "@/components/planner/subject-label";
import { text, usePlannerForm } from "@/components/planner/use-planner-form";
import { api, type Subject, type Task } from "@/lib/api";
import { dateAfter, formatDay, formatMinutes } from "@/lib/format";

type Props = { tasks: Task[]; subjects: Subject[]; mutate: Mutate; onToggle: (task: Task) => Promise<void> };

export function TaskPanel({ tasks, subjects, mutate, onToggle }: Props) {
  const open = tasks.filter((task) => !task.completed);
  const done = tasks.filter((task) => task.completed);
  const today = dateAfter(0);

  function row(task: Task) {
    // The tasks endpoint does not send an overdue flag, only the total in /api/progress.
    const overdue = !task.completed && task.dueDate < today;
    return (
      <CheckRow
        key={task.id}
        title={task.title}
        checked={task.completed}
        when={formatDay(task.dueDate)}
        whenDetail={overdue ? "Overdue" : undefined}
        late={overdue}
        meta={(
          <>
            <SubjectLabel subject={subjects.find((subject) => subject.id === task.subjectId)} />
            <span>{formatMinutes(task.estimatedMinutes)}</span>
            {task.priority === "High" ? <span className="tag-high">High priority</span> : <span>{task.priority} priority</span>}
          </>
        )}
        onToggle={() => onToggle(task)}
      />
    );
  }

  return (
    <section className="panel" aria-labelledby="tasks-heading">
      <div className="panel-heading">
        <h2 id="tasks-heading">Study tasks</h2>
        <span className="panel-count">{open.length} open</span>
      </div>
      {subjects.length === 0 ? (
        <p className="empty-note">Every task belongs to a subject. <a href="#subjects">Add your first subject</a> to start.</p>
      ) : (
        <AddTask subjects={subjects} mutate={mutate} />
      )}
      {open.length > 0 ? <ul className="check-list">{open.map(row)}</ul> : null}
      {open.length === 0 && subjects.length > 0 ? (
        <p className="empty-note">
          {done.length > 0 ? "Every task is finished." : "No tasks yet. Write down one small next step above."}
        </p>
      ) : null}
      {done.length > 0 ? (
        <details className="done-list">
          <summary>{done.length} completed</summary>
          <ul className="check-list">{done.map(row)}</ul>
        </details>
      ) : null}
    </section>
  );
}

function AddTask({ subjects, mutate }: { subjects: Subject[]; mutate: Mutate }) {
  const titleRef = useRef<HTMLInputElement>(null);
  const { busy, error, onSubmit } = usePlannerForm(
    (values) => mutate(() => api.addTask({
      title: text(values, "title"),
      subjectId: Number(values.get("subjectId")),
      dueDate: text(values, "dueDate"),
      estimatedMinutes: Number(values.get("estimatedMinutes")),
      priority: text(values, "priority"),
    })),
    () => {
      // Subject, date and estimate stay, so several tasks can be typed in a row.
      if (titleRef.current) {
        titleRef.current.value = "";
        titleRef.current.focus();
      }
    },
  );

  return (
    <form className="quick-add" onSubmit={onSubmit}>
      <div className="quick-add-main">
        <div className="field">
          <label htmlFor="task-title">Add a task</label>
          <input id="task-title" name="title" ref={titleRef} required maxLength={120} autoComplete="off" placeholder="Finish practice questions" />
        </div>
        <button className="button" type="submit" disabled={busy}>{busy ? "Adding…" : "Add task"}</button>
      </div>
      <div className="quick-add-options">
        <div className="field">
          <label htmlFor="task-subject">Subject</label>
          <select id="task-subject" name="subjectId" required><SubjectOptions subjects={subjects} /></select>
        </div>
        <div className="field">
          <label htmlFor="task-due-date">Due date</label>
          <input id="task-due-date" name="dueDate" type="date" required defaultValue={dateAfter(1)} />
        </div>
        <div className="field">
          <label htmlFor="task-priority">Priority</label>
          <select id="task-priority" name="priority" defaultValue="Medium"><option>Low</option><option>Medium</option><option>High</option></select>
        </div>
        <div className="field">
          <label htmlFor="task-estimate">Minutes</label>
          <input id="task-estimate" name="estimatedMinutes" type="number" inputMode="numeric" min={5} max={600} step={5} required defaultValue={30} />
        </div>
      </div>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
    </form>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ConfirmDialog, type Confirmation } from "@/components/planner/confirm-dialog";
import { BackendOffline, PlannerSkeleton } from "@/components/planner/planner-states";
import { SessionPanel } from "@/components/planner/session-panel";
import { SubjectPanel } from "@/components/planner/subject-panel";
import { TaskPanel } from "@/components/planner/task-panel";
import { WeeklyGoal } from "@/components/planner/weekly-goal";
import { api, ApiError, type Progress, type Session, type Subject, type Task } from "@/lib/api";
import { plural } from "@/lib/format";

type Plan = { subjects: Subject[]; tasks: Task[]; sessions: Session[]; progress: Progress };
type Notice = { text: string; error?: boolean; undo?: () => void };

/** Runs a change against the backend. Resolves to an error message, or null when it worked. */
export type Mutate = (action: () => Promise<unknown>) => Promise<string | null>;

const RECONNECT_MS = 5000;
const NOTICE_MS = 7000;

function headline(progress: Progress) {
  if (progress.overdueTasks > 0) {
    return progress.overdueTasks === 1
      ? "1 task is overdue. Finish it first, or tick it off if it is done."
      : `${progress.overdueTasks} tasks are overdue. Finish those first, or tick off what is already done.`;
  }
  if (progress.openTasks > 0) {
    return `${plural(progress.openTasks, "open task")}, none overdue.`;
  }
  return "No open tasks. Add the next one whenever you are ready.";
}

export function PlannerApp() {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [connectError, setConnectError] = useState<ApiError | null>(null);
  const [checking, setChecking] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const latestLoad = useRef(0);

  /** Lists and totals always come back from Java together, so order and sums stay its decision. */
  const loadAll = useCallback(async () => {
    const load = ++latestLoad.current;
    const [subjects, tasks, sessions, progress] = await Promise.all([
      api.subjects(),
      api.tasks(),
      api.sessions(),
      api.progress(),
    ]);
    if (load === latestLoad.current) setPlan({ subjects, tasks, sessions, progress });
  }, []);

  const connect = useCallback(async () => {
    setChecking(true);
    try {
      await loadAll();
      setConnectError(null);
    } catch (error: unknown) {
      setConnectError(error instanceof ApiError ? error : new ApiError(500, "The planner could not be loaded."));
    } finally {
      setChecking(false);
    }
  }, [loadAll]);

  useEffect(() => {
    void connect();
  }, [connect]);

  useEffect(() => {
    if (plan || !connectError) return;
    const timer = window.setTimeout(() => void connect(), RECONNECT_MS);
    return () => window.clearTimeout(timer);
  }, [plan, connectError, connect]);

  useEffect(() => {
    if (!notice || notice.error) return;
    const timer = window.setTimeout(() => setNotice(null), NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const mutate = useCallback<Mutate>(async (action) => {
    try {
      await action();
    } catch (error: unknown) {
      return error instanceof Error ? error.message : "Something went wrong. Please try again.";
    }
    try {
      await loadAll();
    } catch {
      setNotice({ error: true, text: "Your change was saved, but the list could not refresh. Reload the page to see it." });
    }
    return null;
  }, [loadAll]);

  const toggleTask = useCallback(async (task: Task) => {
    const error = await mutate(() => api.toggleTask(task.id));
    if (error) return setNotice({ error: true, text: error });
    setNotice({
      text: task.completed ? `Reopened “${task.title}”` : `Completed “${task.title}”`,
      undo: () => void toggleTask({ ...task, completed: !task.completed }),
    });
  }, [mutate]);

  const toggleSession = useCallback(async (session: Session) => {
    const error = await mutate(() => api.toggleSession(session.id));
    if (error) return setNotice({ error: true, text: error });
    setNotice({
      text: session.completed ? `“${session.topic}” is planned again` : `Finished “${session.topic}”`,
      undo: () => void toggleSession({ ...session, completed: !session.completed }),
    });
  }, [mutate]);

  function askToRemoveSubject(subject: Subject) {
    if (!plan) return;
    const taskCount = plan.tasks.filter((task) => task.subjectId === subject.id).length;
    const sessionCount = plan.sessions.filter((session) => session.subjectId === subject.id).length;
    setConfirmation({
      title: `Remove ${subject.name}?`,
      detail: taskCount + sessionCount === 0
        ? "It has no tasks or sessions. This cannot be undone."
        : `This also deletes its ${plural(taskCount, "task")} and ${plural(sessionCount, "session")}. It cannot be undone.`,
      action: "Remove subject",
      run: async () => {
        const error = await mutate(() => api.removeSubject(subject.id));
        if (!error) setNotice({ text: `Removed ${subject.name}` });
        return error;
      },
    });
  }

  function askToReset() {
    setConfirmation({
      title: "Reset to the sample plan?",
      detail: "Every subject, task, and session you added is deleted and replaced with the sample ones. It cannot be undone.",
      action: "Reset planner",
      run: async () => {
        const error = await mutate(() => api.resetPlanner());
        if (!error) setNotice({ text: "The sample plan is back" });
        return error;
      },
    });
  }

  return (
    <div className="planner">
      <div className="page-heading">
        <h1>My study planner</h1>
        <p className="page-lede">
          {plan ? headline(plan.progress) : "Subjects, tasks, and study sessions for your week."}
        </p>
      </div>

      {plan ? (
        <>
          <WeeklyGoal progress={plan.progress} mutate={mutate} onSaved={() => setNotice({ text: "Weekly goal updated" })} />
          <div className="planner-columns">
            <TaskPanel tasks={plan.tasks} subjects={plan.subjects} mutate={mutate} onToggle={toggleTask} />
            <SessionPanel sessions={plan.sessions} subjects={plan.subjects} mutate={mutate} onToggle={toggleSession} />
          </div>
          <SubjectPanel subjects={plan.subjects} progress={plan.progress} mutate={mutate} onRemove={askToRemoveSubject} />
          <div className="planner-footer">
            <p>Your plan is saved by the Java backend on this computer.</p>
            <button className="text-button" type="button" onClick={askToReset}>Reset to sample plan</button>
          </div>
        </>
      ) : connectError ? (
        <BackendOffline error={connectError} checking={checking} onRetry={() => void connect()} />
      ) : (
        <PlannerSkeleton />
      )}

      <div className="notice-region" role="status">
        {notice ? (
          <div className={`notice${notice.error ? " notice-error" : ""}`}>
            <span>{notice.text}</span>
            {notice.undo ? <button type="button" onClick={notice.undo}>Undo</button> : null}
            <button type="button" onClick={() => setNotice(null)}>Dismiss</button>
          </div>
        ) : null}
      </div>

      {confirmation ? <ConfirmDialog confirmation={confirmation} onClose={() => setConfirmation(null)} /> : null}
    </div>
  );
}

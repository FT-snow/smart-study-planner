"use client";

import { useRef, useState } from "react";
import type { Mutate } from "@/components/planner/planner-app";
import { usePlannerForm } from "@/components/planner/use-planner-form";
import { api, type Progress } from "@/lib/api";
import { formatMinutes } from "@/lib/format";

export function WeeklyGoal({ progress, mutate, onSaved }: { progress: Progress; mutate: Mutate; onSaved: () => void }) {
  const { completedMinutesThisWeek, weeklyGoalMinutes, percentOfGoal } = progress;
  const [editing, setEditing] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { busy, error, onSubmit } = usePlannerForm(
    (values) => mutate(() => api.saveWeeklyGoal(Number(values.get("weeklyGoalHours")) * 60)),
    () => {
      setEditing(false);
      toggleRef.current?.focus();
      onSaved();
    },
  );

  return (
    <section className="panel goal" aria-labelledby="goal-heading">
      <div className="goal-figure">
        <h2 id="goal-heading">Studied this week</h2>
        <p><strong>{formatMinutes(completedMinutesThisWeek)}</strong> of {formatMinutes(weeklyGoalMinutes)}</p>
      </div>
      <div className="goal-bar">
        <div className="track" role="progressbar" aria-valuenow={percentOfGoal} aria-valuemin={0} aria-valuemax={100} aria-label="Weekly study goal">
          <span style={{ width: `${percentOfGoal}%` }} />
        </div>
        <p>{completedMinutesThisWeek === 0 ? "Finished sessions from this week fill the bar." : `${percentOfGoal}% of your weekly goal`}</p>
      </div>
      <button className="button button-secondary button-small" type="button" ref={toggleRef} aria-expanded={editing} aria-controls="goal-form" onClick={() => setEditing(!editing)}>
        {editing ? "Close" : "Change goal"}
      </button>
      <form className="goal-form" id="goal-form" hidden={!editing} onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor="weekly-goal-hours">Hours a week</label>
          <input id="weekly-goal-hours" name="weeklyGoalHours" type="number" inputMode="decimal" min={1} max={80} step={0.5} required defaultValue={weeklyGoalMinutes / 60} />
        </div>
        <button className="button" type="submit" disabled={busy}>{busy ? "Saving…" : "Save goal"}</button>
        {error ? <p className="form-error" role="alert">{error}</p> : null}
      </form>
    </section>
  );
}

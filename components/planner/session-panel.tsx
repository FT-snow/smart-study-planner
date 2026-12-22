"use client";

import { useRef, useState } from "react";
import { CheckRow } from "@/components/planner/check-row";
import type { Mutate } from "@/components/planner/planner-app";
import { SubjectLabel, SubjectOptions } from "@/components/planner/subject-label";
import { text, usePlannerForm } from "@/components/planner/use-planner-form";
import { api, type Session, type Subject } from "@/lib/api";
import { dateAfter, formatDay, formatMinutes, formatTime } from "@/lib/format";

type Props = { sessions: Session[]; subjects: Subject[]; mutate: Mutate; onToggle: (session: Session) => Promise<void> };

export function SessionPanel({ sessions, subjects, mutate, onToggle }: Props) {
  const [adding, setAdding] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const planned = sessions.filter((session) => !session.completed);
  const done = sessions.filter((session) => session.completed);

  const row = (session: Session) => (
    <CheckRow
      key={session.id}
      title={session.topic}
      checked={session.completed}
      when={formatDay(session.date)}
      whenDetail={formatTime(session.time)}
      meta={(
        <>
          <SubjectLabel subject={subjects.find((subject) => subject.id === session.subjectId)} />
          <span>{formatMinutes(session.durationMinutes)}</span>
        </>
      )}
      onToggle={() => onToggle(session)}
    />
  );

  return (
    <section className="panel" aria-labelledby="sessions-heading">
      <div className="panel-heading">
        <h2 id="sessions-heading">Study sessions</h2>
        <span className="panel-count">{planned.length} planned</span>
        {subjects.length > 0 ? (
          <button className="button button-secondary button-small" type="button" ref={toggleRef} aria-expanded={adding} aria-controls="session-form" onClick={() => setAdding(!adding)}>
            {adding ? "Close" : "Plan a session"}
          </button>
        ) : null}
      </div>
      <div id="session-form">
        {adding && subjects.length > 0 ? (
          <AddSession subjects={subjects} mutate={mutate} onAdded={() => { setAdding(false); toggleRef.current?.focus(); }} />
        ) : null}
      </div>
      {planned.length > 0 ? <ul className="check-list">{planned.map(row)}</ul> : (
        <p className="empty-note">
          {subjects.length === 0 ? "Sessions appear here once you have a subject." : "No sessions planned. Reserve a time for one topic."}
        </p>
      )}
      {done.length > 0 ? (
        <details className="done-list">
          <summary>{done.length} finished</summary>
          <ul className="check-list">{done.map(row)}</ul>
        </details>
      ) : null}
    </section>
  );
}

function AddSession({ subjects, mutate, onAdded }: { subjects: Subject[]; mutate: Mutate; onAdded: () => void }) {
  const { busy, error, onSubmit } = usePlannerForm(
    (values) => mutate(() => api.addSession({
      topic: text(values, "topic"),
      subjectId: Number(values.get("subjectId")),
      date: text(values, "date"),
      time: text(values, "time"),
      durationMinutes: Number(values.get("durationMinutes")),
    })),
    onAdded,
  );

  return (
    <form className="panel-form" onSubmit={onSubmit}>
      <div className="field field-wide">
        <label htmlFor="session-topic">What will you study?</label>
        <input id="session-topic" name="topic" required maxLength={120} autoComplete="off" autoFocus placeholder="Review constructors" />
      </div>
      <div className="field">
        <label htmlFor="session-subject">Subject</label>
        <select id="session-subject" name="subjectId" required><SubjectOptions subjects={subjects} /></select>
      </div>
      <div className="field">
        <label htmlFor="session-duration">Minutes</label>
        <input id="session-duration" name="durationMinutes" type="number" inputMode="numeric" min={10} max={240} step={5} required defaultValue={45} />
      </div>
      <div className="field">
        <label htmlFor="session-date">Date</label>
        <input id="session-date" name="date" type="date" required defaultValue={dateAfter(0)} />
      </div>
      <div className="field">
        <label htmlFor="session-time">Time</label>
        <input id="session-time" name="time" type="time" required defaultValue="16:00" />
      </div>
      {error ? <p className="form-error field-wide" role="alert">{error}</p> : null}
      <button className="button" type="submit" disabled={busy}>{busy ? "Adding…" : "Add session"}</button>
    </form>
  );
}

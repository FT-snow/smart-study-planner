"use client";

import { useRef, useState } from "react";
import type { Mutate } from "@/components/planner/planner-app";
import { SubjectLabel } from "@/components/planner/subject-label";
import { text, usePlannerForm } from "@/components/planner/use-planner-form";
import { api, type Progress, type Subject } from "@/lib/api";
import { formatMinutes } from "@/lib/format";

type Props = { subjects: Subject[]; progress: Progress; mutate: Mutate; onRemove: (subject: Subject) => void };

export function SubjectPanel({ subjects, progress, mutate, onRemove }: Props) {
  const [adding, setAdding] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const empty = subjects.length === 0;

  return (
    <section className="panel" id="subjects" aria-labelledby="subjects-heading">
      <div className="panel-heading">
        <h2 id="subjects-heading">Subjects</h2>
        <span className="panel-count">{empty ? "None yet" : subjects.length}</span>
        {empty ? null : (
          <button className="button button-secondary button-small" type="button" ref={toggleRef} aria-expanded={adding} aria-controls="subject-form" onClick={() => setAdding(!adding)}>
            {adding ? "Close" : "Add a subject"}
          </button>
        )}
      </div>
      <div id="subject-form">
        {adding || empty ? (
          <AddSubject mutate={mutate} focus={adding} onAdded={() => { setAdding(false); toggleRef.current?.focus(); }} />
        ) : null}
      </div>
      {empty ? null : (
        <ul className="subject-list">
          {subjects.map((subject) => {
            const bar = progress.subjects.find((item) => item.subjectId === subject.id);
            return (
              <li className="subject-row" key={subject.id}>
                <div className="subject-name">
                  <strong><SubjectLabel subject={subject} /></strong>
                  <span>{subject.code}</span>
                </div>
                <div className="subject-progress">
                  {/* The backend sums every finished session here, not only this week's. */}
                  <span>{formatMinutes(bar?.completedMinutes ?? 0)} finished in total</span>
                  <span>Target {formatMinutes(subject.targetMinutes)} a week</span>
                  <span className="track" aria-hidden="true"><span style={{ width: `${bar?.percentComplete ?? 0}%` }} /></span>
                </div>
                <button className="text-button" type="button" aria-label={`Remove ${subject.name}`} onClick={() => onRemove(subject)}>Remove</button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function AddSubject({ mutate, focus, onAdded }: { mutate: Mutate; focus: boolean; onAdded: () => void }) {
  const { busy, error, onSubmit } = usePlannerForm(
    (values) => mutate(() => api.addSubject({
      name: text(values, "name"),
      code: text(values, "code"),
      targetMinutes: Number(values.get("targetHours")) * 60,
      color: text(values, "color"),
    })),
    onAdded,
  );

  return (
    <form className="panel-form panel-form-row" onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="subject-name">Subject name</label>
        <input id="subject-name" name="name" required maxLength={80} autoComplete="off" autoFocus={focus} placeholder="Object-Oriented Programming" />
      </div>
      <div className="field">
        <label htmlFor="subject-code">Course code</label>
        <input id="subject-code" name="code" required maxLength={20} autoComplete="off" placeholder="CSC2104" />
      </div>
      <div className="field">
        <label htmlFor="subject-hours">Hours a week</label>
        <input id="subject-hours" name="targetHours" type="number" inputMode="decimal" min={0.5} max={40} step={0.5} required defaultValue={3} />
      </div>
      <div className="field">
        <label htmlFor="subject-color">Label color</label>
        <select id="subject-color" name="color" defaultValue="blue"><option value="blue">Blue</option><option value="gold">Gold</option><option value="green">Green</option><option value="violet">Violet</option></select>
      </div>
      <button className="button" type="submit" disabled={busy}>{busy ? "Adding…" : "Add subject"}</button>
      {error ? <p className="form-error field-wide" role="alert">{error}</p> : null}
    </form>
  );
}

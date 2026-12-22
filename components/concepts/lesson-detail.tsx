"use client";

import { useEffect, useState, type Ref } from "react";
import type { OpenLesson } from "@/components/concepts/concept-explorer";
import { conceptCatalog } from "@/lib/conceptCatalog";
import { conceptNotes } from "@/lib/conceptNotes";
import { lessonExamples } from "@/lib/lessonExamples";
import type { JavaConceptSummary } from "@/lib/types";
import { useCopy } from "@/lib/useCopy";

type Props = {
  lesson: JavaConceptSummary;
  reviewed: boolean;
  headingRef: Ref<HTMLHeadingElement>;
  hrefFor: (lecture: number) => string;
  listHref: string;
  onOpen: OpenLesson;
  onToggleReviewed: () => void;
};

export function LessonDetail({ lesson, reviewed, headingRef, hrefFor, listHref, onOpen, onToggleReviewed }: Props) {
  const note = conceptNotes[lesson.number];
  const example = lessonExamples[lesson.number];
  const previous = conceptCatalog.find((item) => item.number === lesson.number - 1);
  const next = conceptCatalog.find((item) => item.number === lesson.number + 1);

  return (
    <article className="lesson" aria-labelledby="lesson-title">
      <a className="text-link lesson-back" href={listHref} onClick={(event) => onOpen(event, null)}>← All lessons</a>
      <header className="lesson-heading">
        <h2 id="lesson-title" ref={headingRef} tabIndex={-1}>{lesson.topic}</h2>
        <p>Lecture {lesson.number} · {lesson.co}</p>
      </header>

      <div className="lesson-notes">
        <section>
          <h3>The idea</h3>
          <p>{note.javaIdea}</p>
        </section>
        <section>
          <h3>In the study planner</h3>
          <p>{note.studyUse}</p>
        </section>
      </div>

      <section>
        <h3>What to notice in the example</h3>
        <ol className="walkthrough">
          {example.walkthrough.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </section>

      <JavaSource file={example.file} />

      <details className="expected-output">
        <summary>Show expected console output</summary>
        <pre tabIndex={0}><code>{example.output}</code></pre>
        <p className="fine-print">This is a teaching preview, not a Java runtime. The Next.js page displays the example but does not execute Java.</p>
      </details>

      <div className="lesson-actions">
        <button className={`button${reviewed ? " button-secondary" : ""}`} type="button" onClick={onToggleReviewed}>
          {reviewed ? "Mark as not reviewed" : "Mark lesson reviewed"}
        </button>
        <nav className="lesson-pager" aria-label="Neighbouring lessons">
          {previous ? (
            <a href={hrefFor(previous.number)} onClick={(event) => onOpen(event, previous.number)}>
              <span>Previous, lecture {previous.number}</span>{previous.topic}
            </a>
          ) : <span />}
          {next ? (
            <a href={hrefFor(next.number)} onClick={(event) => onOpen(event, next.number)}>
              <span>Next, lecture {next.number}</span>{next.topic}
            </a>
          ) : null}
        </nav>
      </div>
    </article>
  );
}

function JavaSource({ file }: { file: string }) {
  const [source, setSource] = useState("");
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const { status, copy } = useCopy();

  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    fetch(`/java/${file}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.text();
      })
      .then(setSource)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [file, attempt]);

  return (
    <section className="source">
      <div className="code-heading">
        <div>
          <h3>Java example</h3>
          <code className="file-name">{file.split("/").pop()}</code>
        </div>
        <div className="button-row">
          <a className="button button-secondary button-small" href={`/java/${file}`} download>Download</a>
          <button className="button button-secondary button-small" type="button" disabled={!source} onClick={() => void copy(source)}>
            <span aria-live="polite">{status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : "Copy code"}</span>
          </button>
        </div>
      </div>
      {failed ? (
        <p className="form-error" role="alert">
          This Java file could not be loaded. <button className="text-button" type="button" onClick={() => setAttempt(attempt + 1)}>Try again</button>
        </p>
      ) : (
        <pre className="java-code" tabIndex={0} aria-busy={!source}><code>{source || "Loading Java source…"}</code></pre>
      )}
    </section>
  );
}

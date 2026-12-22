"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BASE_URL, type ApiError } from "@/lib/api";
import { useCopy } from "@/lib/useCopy";

const START_COMMAND = "cd backend\nmvn spring-boot:run";
/** Mirrors CorsConfig.java: the backend refuses pages opened from any other origin. */
const ALLOWED_ORIGINS = ["http://localhost:3000", "http://localhost:3001"];

export function BackendOffline({ error, checking, onRetry }: { error: ApiError; checking: boolean; onRetry: () => void }) {
  const [origin, setOrigin] = useState("");
  const { status, copy } = useCopy();
  const unreachable = error.status === 0;

  useEffect(() => setOrigin(window.location.origin), []);

  return (
    <section className="panel offline" aria-labelledby="offline-heading">
      <div>
        <h2 id="offline-heading">{unreachable ? "The Java backend is offline" : "The Java backend reported a problem"}</h2>
        <p>
          {unreachable
            ? `Your subjects, tasks, and sessions are stored there, and nothing is answering at ${BASE_URL}. Nothing has been deleted.`
            : error.message}
        </p>
        <div className="button-row">
          <button className="button" type="button" aria-disabled={checking} onClick={() => { if (!checking) onRetry(); }}>Try again</button>
          <Link className="button button-secondary" href="/concepts">Read Java concepts</Link>
        </div>
        <p className="fine-print">The page also checks every few seconds and opens your plan as soon as the backend answers.</p>
      </div>
      {unreachable ? (
        <div className="offline-steps">
          <div className="code-heading">
            <h3>Start it from the project folder</h3>
            <button className="button button-secondary button-small" type="button" onClick={() => void copy(START_COMMAND)}>
              {status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : "Copy"}
            </button>
          </div>
          <pre><code>{START_COMMAND}</code></pre>
          <p className="fine-print">Needs JDK 17 or newer and Maven.</p>
          {origin && !ALLOWED_ORIGINS.includes(origin) ? (
            <p className="fine-print">
              Already running? By default it only accepts this page from localhost:3000 or localhost:3001, and you are on {origin.replace(/^https?:\/\//, "")}.
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function SkeletonRows({ count }: { count: number }) {
  return (
    <div className="skeleton-rows">
      {Array.from({ length: count }, (_, index) => <div key={index}><span /><span /></div>)}
    </div>
  );
}

export function PlannerSkeleton() {
  return (
    <div className="skeleton" aria-busy="true">
      <p className="visually-hidden" role="status">Loading your plan</p>
      <section className="panel goal">
        <div className="goal-figure"><h2>Studied this week</h2><span className="skeleton-figure" /></div>
        <div className="goal-bar"><div className="track" /></div>
      </section>
      <div className="planner-columns">
        <section className="panel"><div className="panel-heading"><h2>Study tasks</h2></div><SkeletonRows count={5} /></section>
        <section className="panel"><div className="panel-heading"><h2>Study sessions</h2></div><SkeletonRows count={5} /></section>
      </div>
      <section className="panel"><div className="panel-heading"><h2>Subjects</h2></div><SkeletonRows count={3} /></section>
    </div>
  );
}

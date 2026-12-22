"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { LessonDetail } from "@/components/concepts/lesson-detail";
import { conceptCatalog } from "@/lib/conceptCatalog";
import { conceptGroups } from "@/lib/conceptGroups";
import { useReviewedLessons } from "@/lib/useReviewedLessons";

const LIST_HREF = "/concepts";
const lessonHref = (lecture: number) => `/concepts?lecture=${lecture}`;

export type OpenLesson = (event: MouseEvent<HTMLAnchorElement>, lecture: number | null) => void;

export function ConceptExplorer() {
  const param = Number(useSearchParams().get("lecture"));
  const requested = conceptCatalog.find((lesson) => lesson.number === param);
  // Without ?lecture the phone shows only the list; wide screens show it beside lesson 1.
  const selected = requested ?? conceptCatalog[0];

  const { reviewed, ready, toggle } = useReviewedLessons();
  const [query, setQuery] = useState("");
  const [unreviewedOnly, setUnreviewedOnly] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moveToLesson = useRef(false);
  const listScroll = useRef(0);

  const matches = useMemo(() => {
    const term = query.trim().toLowerCase();
    const lecture = term.match(/^(?:lecture|l)?\s*(\d+)$/)?.[1];
    return conceptCatalog.filter((lesson) => {
      if (unreviewedOnly && reviewed.includes(lesson.number)) return false;
      if (lecture) return String(lesson.number) === lecture;
      return lesson.topic.toLowerCase().includes(term) || lesson.co.toLowerCase().includes(term);
    });
  }, [query, unreviewedOnly, reviewed]);

  /** Plain clicks switch in place; modified clicks keep the browser's own link behaviour. */
  const openLesson: OpenLesson = (event, lecture) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const fromList = event.currentTarget.closest(".lesson-index") !== null;
    const phone = window.matchMedia("(max-width: 820px)").matches;
    if (fromList) listScroll.current = window.scrollY;
    moveToLesson.current = phone || !fromList;
    window.history.pushState(null, "", lecture === null ? LIST_HREF : lessonHref(lecture));
  };

  useEffect(() => {
    if (!moveToLesson.current) return;
    moveToLesson.current = false;
    if (requested) {
      headingRef.current?.focus({ preventScroll: true });
      headingRef.current?.closest(".lesson")?.scrollIntoView();
    } else {
      window.scrollTo(0, listScroll.current);
    }
  }, [requested]);

  return (
    <div className="concepts" data-view={requested ? "lesson" : "list"}>
      <div className="page-heading">
        <h1>Concept library</h1>
        <p className="page-lede">Forty-eight short lessons. Each connects one Java idea to a study-planner example.</p>
      </div>

      <div className="concept-explorer">
        <nav className="lesson-index" aria-label="Lessons">
          <div className="lesson-index-tools">
            <div className="review-progress">
              <p>{ready ? `${reviewed.length} of ${conceptCatalog.length} reviewed, saved in this browser` : "Loading saved progress…"}</p>
              <div className="track" role="progressbar" aria-valuenow={reviewed.length} aria-valuemin={0} aria-valuemax={conceptCatalog.length} aria-label="Lessons reviewed">
                <span style={{ width: `${(reviewed.length / conceptCatalog.length) * 100}%` }} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="lesson-search">Find a lesson</label>
              <input id="lesson-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Topic or lecture number" />
            </div>
            <label className="check-label">
              <input type="checkbox" checked={unreviewedOnly} onChange={(event) => setUnreviewedOnly(event.target.checked)} />
              <span>Only lessons I have not reviewed</span>
            </label>
          </div>

          <div className="lesson-groups">
            {conceptGroups.map((group) => {
              const lessons = matches.filter((lesson) => lesson.co === group.co);
              if (lessons.length === 0) return null;
              return (
                <section key={group.co}>
                  <div className="lesson-group-heading">
                    <h2>{group.title}</h2>
                    <span>{group.range}</span>
                  </div>
                  <ul>
                    {lessons.map((lesson) => (
                      <li key={lesson.number}>
                        <a
                          className="lesson-link"
                          href={lessonHref(lesson.number)}
                          aria-current={lesson.number === selected.number ? "true" : undefined}
                          onClick={(event) => openLesson(event, lesson.number)}
                        >
                          <span className="lesson-number">{lesson.number}</span>
                          <span>{lesson.topic}</span>
                          {reviewed.includes(lesson.number) ? (
                            <svg className="lesson-check" viewBox="0 0 16 16" role="img" aria-label="Reviewed"><path d="m3 8.5 3.2 3.2L13 4.8" /></svg>
                          ) : null}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
            <p className="empty-note" role="status">
              {matches.length > 0 ? null : (
                <>
                  {query.trim() ? `No lessons match “${query.trim()}”. ` : "You have reviewed every lesson. "}
                  <button className="text-button" type="button" onClick={() => { setQuery(""); setUnreviewedOnly(false); }}>Show all lessons</button>
                </>
              )}
            </p>
          </div>
        </nav>

        <LessonDetail
          key={selected.number}
          lesson={selected}
          reviewed={reviewed.includes(selected.number)}
          headingRef={headingRef}
          hrefFor={lessonHref}
          listHref={LIST_HREF}
          onOpen={openLesson}
          onToggleReviewed={() => toggle(selected.number)}
        />
      </div>
    </div>
  );
}

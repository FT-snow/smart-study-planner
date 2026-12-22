"use client";

import { useEffect, useState } from "react";

const PROGRESS_KEY = "study-planner-java-progress-v1";

/** Reviewed lecture numbers, kept in localStorage. Works for the visit when storage is blocked. */
export function useReviewedLessons() {
  const [reviewed, setReviewed] = useState<number[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const values: unknown = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? "[]");
      if (Array.isArray(values)) {
        setReviewed([...new Set(values.filter((value): value is number =>
          Number.isInteger(value) && value >= 1 && value <= 48,
        ))]);
      }
    } catch {
      // Blocked or unreadable storage: start with nothing reviewed.
    }
    setReady(true);
  }, []);

  function toggle(lecture: number) {
    const next = reviewed.includes(lecture)
      ? reviewed.filter((number) => number !== lecture)
      : [...reviewed, lecture].sort((a, b) => a - b);
    setReviewed(next);
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
    } catch {
      // Storage is blocked; the tick still shows until the page is closed.
    }
  }

  return { reviewed, ready, toggle };
}

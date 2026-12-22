import type { Subject } from "@/lib/api";

export function SubjectLabel({ subject }: { subject?: Subject }) {
  if (!subject) return <span>Subject removed</span>;
  return (
    <span className="subject-label">
      <span className={`subject-swatch swatch-${subject.color}`} aria-hidden="true" />
      {subject.name}
    </span>
  );
}

export function SubjectOptions({ subjects }: { subjects: Subject[] }) {
  return subjects.map((subject) => (
    <option key={subject.id} value={subject.id}>{subject.code} · {subject.name}</option>
  ));
}

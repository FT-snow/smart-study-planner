import Link from "next/link";
import SonarGridDemo from "@/components/ui/demo";
import { conceptCatalog } from "@/lib/conceptCatalog";
import { conceptGroups } from "@/lib/conceptGroups";

const steps = [
  {
    title: "Add your subjects",
    description: "Set up every course you are taking and choose a weekly time target.",
  },
  {
    title: "List the next tasks",
    description: "Add assignments and revision work with due dates and a time estimate.",
  },
  {
    title: "Schedule study sessions",
    description: "Choose a subject, give the session one topic, and mark it complete when you finish.",
  },
];

/** Topic names only; practice sessions say nothing about what a group covers. */
function topicsIn(co: string) {
  const topics = conceptCatalog
    .filter((lesson) => lesson.co === co && !lesson.topic.startsWith("Practice"))
    .map((lesson) => lesson.topic.replace(/\s*\(.*\)$/, ""));
  return [...new Set(topics)].slice(-4).join(" · ");
}

export default function HomePage() {
  return (
    <>
      <SonarGridDemo />

      <section className="section" aria-labelledby="routine-heading">
        <div className="section-heading">
          <h2 id="routine-heading">Keep the plan simple</h2>
          <Link className="text-link" href="/build">See how it works →</Link>
        </div>
        <ol className="workflow workflow-three">
          {steps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section home-concepts" aria-labelledby="concepts-heading">
        <div>
          <h2 id="concepts-heading">Explore all 48 Java topics</h2>
          <p>
            Each lesson connects a programming idea to the subjects, tasks, and sessions a student organizes here.
          </p>
          <Link className="text-link" href="/concepts">Browse the concepts →</Link>
        </div>
        <ul className="group-links">
          {conceptGroups.map((group) => (
            <li key={group.co}>
              <Link href={`/concepts?lecture=${group.first}`}>
                <strong>{group.title}</strong>
                <span>{group.range}</span>
                <span>{topicsIn(group.co)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

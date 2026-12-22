import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "How it works" };

const buildSteps = [
  {
    title: "Model the people and records",
    concepts: "Classes · objects · constructors · access control",
    detail: "Create Student, Subject, StudyTask, and StudySession classes. Constructors establish valid starting values; private fields protect each object's state.",
    lectures: ["3", "10", "13", "18"],
  },
  {
    title: "Give each object useful behavior",
    concepts: "Methods · overloading · parameters · return values",
    detail: "Add methods to complete a task, reschedule a session, and calculate progress. Use overloads when the same calculation accepts different kinds of input.",
    lectures: ["12", "14–17"],
  },
  {
    title: "Connect the model",
    concepts: "Inheritance · interfaces · polymorphism · composition",
    detail: "Share person details through a parent class. Let StudyPlan contain subjects and sessions. Use an interface when several reminder types share one capability.",
    lectures: ["22–31"],
  },
  {
    title: "Enforce planner rules",
    concepts: "Conditions · exceptions · validation",
    detail: "Reject empty topics, invalid session lengths, duplicate time slots, and dates that do not make sense. Report each problem with a clear exception or message.",
    lectures: ["4–5", "36–39"],
  },
  {
    title: "Read and write study data",
    concepts: "Console input · text files · byte streams",
    detail: "Read a preset study plan, save a progress report, and recover from missing or malformed files. These examples use only Java's standard library.",
    lectures: ["32–35"],
  },
  {
    title: "Coordinate concurrent work",
    concepts: "Threads · synchronization · wait/notify",
    detail: "Run independent planner tasks at the same time, protect a limited focus slot, and notify the next waiting session when a slot is released.",
    lectures: ["40–48"],
  },
];

const classMap = [
  { name: "Person", kind: "base class", children: ["Student", "StudyMember"] },
  { name: "StudyMember", kind: "abstract", children: ["Mentor", "Tutor"] },
  { name: "Mentor", kind: "parent class", children: ["AdvancedMentor"] },
  { name: "StudyPlan", kind: "has-a", children: ["Student", "Subject[]", "StudySession[]", "StudyTask[]"] },
  { name: "Subject", kind: "has-a", children: ["Topic[]", "StudyResource[]"] },
];

const studyPlanSketch = `import java.util.ArrayList;
import java.util.List;

class StudyPlan {
    private final Student student;
    private final List<Subject> subjects = new ArrayList<>();
    private final List<StudySession> sessions = new ArrayList<>();

    StudyPlan(Student student) {
        this.student = student;
    }

    void addSubject(Subject subject) {
        subjects.add(subject);
    }

    void addSession(StudySession session) {
        sessions.add(session);
    }
}`;

export default function BuildPage() {
  return (
    <>
      <div className="page-heading">
        <h1>How it works</h1>
        <p className="page-lede">
          Set up your subjects, organize the next tasks, then plan study sessions around your week.
        </p>
      </div>

      <section className="section" aria-labelledby="use-heading">
        <div className="section-heading">
          <h2 id="use-heading">From a busy week to a clear next step</h2>
          <Link className="text-link" href="/planner">Go to my planner →</Link>
        </div>
        <ol className="workflow">
          <li><h3>Add every subject</h3><p>Give each course a weekly time target so your workload is visible.</p></li>
          <li><h3>Write down tasks</h3><p>Add deadlines, priorities, and a realistic estimate for each assignment.</p></li>
          <li><h3>Reserve study sessions</h3><p>Choose a subject, a topic, a date, and a duration.</p></li>
          <li><h3>Mark progress as you go</h3><p>Completed sessions count toward the weekly goal; finished tasks leave the open list.</p></li>
        </ol>
        <p className="fine-print">The Java backend saves your plan on this computer. Add as many subjects as you need.</p>
      </section>

      <section className="section model" aria-labelledby="model-heading">
        <div>
          <h2 id="model-heading">Choose classes from the study-planning problem</h2>
          <dl className="class-map">
            {classMap.map((item) => (
              <div key={item.name}>
                <dt><code>{item.name}</code> <span>{item.kind}</span></dt>
                <dd>{item.children.map((child) => <code key={child}>{child}</code>)}</dd>
              </div>
            ))}
          </dl>
          <p className="fine-print">
            “is-a” relationships use inheritance. “has-a” relationships use fields and collections (composition).
          </p>
        </div>

        <div className="source">
          <div className="code-heading">
            <div>
              <h3>Composition example</h3>
              <code className="file-name">StudyPlan.java · integration sketch</code>
            </div>
          </div>
          <pre className="java-code" tabIndex={0}><code>{studyPlanSketch}</code></pre>
          <p className="fine-print">The plan contains other objects. Each class can be tested and explained separately.</p>
        </div>
      </section>

      <section className="section" aria-labelledby="steps-heading">
        <div className="section-heading">
          <h2 id="steps-heading">How the concepts build up</h2>
          <Link className="text-link" href="/concepts">Browse all 48 lessons →</Link>
        </div>
        <ol className="build-steps">
          {buildSteps.map((step) => (
            <li key={step.title}>
              <div>
                <h3>{step.title}</h3>
                <p className="build-concepts">{step.concepts}</p>
              </div>
              <div>
                <p>{step.detail}</p>
                <p className="lecture-links">
                  {step.lectures.map((range) => (
                    <Link href={`/concepts?lecture=${range.split("–")[0]}`} key={range}>
                      {range.includes("–") ? "Lectures" : "Lecture"} {range}
                    </Link>
                  ))}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="section callout" aria-labelledby="distinction-heading">
        <h2 id="distinction-heading">This site teaches the Java implementation</h2>
        <p>
          The Next.js frontend stores lesson text, code examples, and review progress in the browser. It displays the Java source and sample output but does not execute it. Only the planner page talks to a running Java program.
        </p>
      </section>
    </>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="message-page">
      <h1>Page not found</h1>
      <p>This address does not match any page in the study planner.</p>
      <div className="button-row">
        <Link className="button" href="/planner">Open my planner</Link>
        <Link className="button button-secondary" href="/concepts">Browse Java concepts</Link>
      </div>
    </div>
  );
}

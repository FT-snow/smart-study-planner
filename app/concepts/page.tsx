import type { Metadata } from "next";
import { Suspense } from "react";
import { ConceptExplorer } from "@/components/concepts/concept-explorer";

export const metadata: Metadata = { title: "Java concepts" };

export default function ConceptsPage() {
  return (
    <Suspense
      fallback={(
        <div className="page-heading">
          <h1>Concept library</h1>
          <p className="page-lede">Loading lessons…</p>
        </div>
      )}
    >
      <ConceptExplorer />
    </Suspense>
  );
}

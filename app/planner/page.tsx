import type { Metadata } from "next";
import { PlannerApp } from "@/components/planner/planner-app";

export const metadata: Metadata = { title: "My planner" };

export default function PlannerPage() {
  return <PlannerApp />;
}

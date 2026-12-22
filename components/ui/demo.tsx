"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SamplePlan } from "@/components/home/sample-plan";
import { SonarGrid } from "@/components/ui/sonar-grid";

const settings = {
  ringWidth: 76,
  speed: 220,
  amplitude: 1.2,
  pingEvery: 4.2,
  interactive: true,
  spacing: 30,
  baseOpacity: 0.2,
  useThemeColor: true,
  color: "#3b559f",
};

export default function SonarGridDemo(props: Partial<typeof settings>) {
  const s = { ...settings, ...props };

  return (
    <SonarGrid
      ringWidth={s.ringWidth}
      speed={s.speed}
      amplitude={s.amplitude}
      pingEvery={s.pingEvery}
      interactive={s.interactive}
      spacing={s.spacing}
      baseOpacity={s.baseOpacity}
      color={s.useThemeColor ? undefined : s.color}
      pingArea={[0.22, 0.18, 0.78, 0.82]}
      className="sonar-hero"
      role="region"
      aria-label="Interactive Java study planner introduction"
    >
      <div className="sonar-hero-content">
        <div className="sonar-hero-copy">
          <h1 className="sonar-hero-title">
            Plan your week without losing track.
          </h1>
          <p className="sonar-hero-description">
            Organize all your subjects, tasks, and study sessions in one simple place. Explore the Java concepts behind the project when you are ready.
          </p>
          <div className="button-row">
            <Link className="button button-large" href="/planner">
              Open my planner
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link className="button button-secondary button-large" href="/concepts">
              Explore Java concepts
            </Link>
          </div>
        </div>
        <SamplePlan />
      </div>
    </SonarGrid>
  );
}

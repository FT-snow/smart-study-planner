"use client";

import { useState, type ReactNode } from "react";

/** One task or session: ticking the box (or its title) finishes it, unticking reopens it. */
export function CheckRow({ title, checked, meta, when, whenDetail, late = false, onToggle }: {
  title: string;
  checked: boolean;
  meta: ReactNode;
  when: string;
  whenDetail?: string;
  late?: boolean;
  onToggle: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    await onToggle();
    setBusy(false);
  }

  return (
    <li className="check-row" data-busy={busy || undefined}>
      <label className="check-label">
        <input type="checkbox" checked={checked !== busy} aria-disabled={busy} onChange={() => void toggle()} />
        <span className="check-title">{title}</span>
      </label>
      <p className="check-meta">{meta}</p>
      <p className={`check-when${late ? " check-when-late" : ""}`}>
        <span>{when}</span>
        {whenDetail ? <span>{whenDetail}</span> : null}
      </p>
    </li>
  );
}

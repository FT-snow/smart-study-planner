"use client";

import { useEffect, useRef, useState } from "react";

export type Confirmation = {
  title: string;
  detail: string;
  action: string;
  run: () => Promise<string | null>;
};

export function ConfirmDialog({ confirmation, onClose }: { confirmation: Confirmation; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  async function confirm() {
    setBusy(true);
    setError("");
    const message = await confirmation.run();
    setBusy(false);
    if (message) setError(message);
    else dialogRef.current?.close();
  }

  return (
    <dialog className="dialog" ref={dialogRef} onClose={onClose} aria-labelledby="dialog-title" aria-describedby="dialog-detail">
      <h2 id="dialog-title">{confirmation.title}</h2>
      <p id="dialog-detail">{confirmation.detail}</p>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <div className="button-row">
        <button className="button button-secondary" type="button" autoFocus onClick={() => dialogRef.current?.close()}>Cancel</button>
        <button className="button button-danger" type="button" disabled={busy} onClick={() => void confirm()}>
          {busy ? "Working…" : confirmation.action}
        </button>
      </div>
    </dialog>
  );
}

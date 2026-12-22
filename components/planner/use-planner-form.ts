"use client";

import { useState, type FormEvent } from "react";

/** Shared submit state: one request at a time, and typed values survive a rejected request. */
export function usePlannerForm(
  submit: (values: FormData) => Promise<string | null>,
  onSuccess: (form: HTMLFormElement) => void,
) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    const message = await submit(new FormData(form));
    setBusy(false);
    if (message) setError(message);
    else onSuccess(form);
  }

  return { busy, error, onSubmit };
}

export function text(values: FormData, name: string) {
  return String(values.get(name) ?? "").trim();
}

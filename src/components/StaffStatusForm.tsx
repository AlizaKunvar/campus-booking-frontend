"use client";
import { useState } from "react";
import { updateBookingStatus, ApiError } from "@/lib/client-api";

export default function StaffStatusForm() {
  const [id, setId] = useState("");
  const [status, setStatus] = useState("confirmed");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!id.trim()) return setMsg({ ok: false, text: "Enter a loan ID." });
    try {
      await updateBookingStatus(id.trim(), status);
      setMsg({ ok: true, text: `Loan ${id.trim()} is now ${status}.` });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof ApiError ? err.message : "Request failed." });
    }
  }
  const field = "mt-1 w-full rounded border border-ink/30 bg-white px-3 py-2";
  return (
    <form onSubmit={submit} className="max-w-sm rounded border border-ink/15 bg-white p-4" aria-label="Change loan status">
      <h2 className="font-display text-xl font-semibold">Change loan status</h2>
      <p className="text-sm text-ink/70">Status only moves forward: pending, confirmed, completed (or cancelled).</p>
      <label className="mt-3 block text-sm font-medium" htmlFor="loanId">Loan ID
        <input id="loanId" className={field} value={id} onChange={(e) => setId(e.target.value)} />
      </label>
      <label className="mt-3 block text-sm font-medium" htmlFor="newStatus">New status
        <select id="newStatus" className={field} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="confirmed">confirmed</option>
          <option value="completed">completed</option>
          <option value="cancelled">cancelled</option>
        </select>
      </label>
      {msg && <p role="alert" className={`mt-3 text-sm font-medium ${msg.ok ? "text-ok" : "text-signal"}`}>{msg.text}</p>}
      <button type="submit" className="mt-4 rounded bg-steel px-4 py-2 font-medium text-white">Update status</button>
    </form>
  );
}

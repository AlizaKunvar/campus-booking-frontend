"use client";
import { useState } from "react";
import { useCreateBooking } from "@/lib/hooks";
import { ApiError } from "@/lib/client-api";
import type { Resource } from "@/lib/types";

export default function BookingForm({ resources }: { resources: Resource[] }) {
  const [resourceId, setResourceId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [validation, setValidation] = useState<string | null>(null);
  const mutation = useCreateBooking(resources);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const qty = Number(quantity);
    if (!resourceId) return setValidation("Choose a piece of equipment.");
    if (!quantity.trim() || !Number.isInteger(qty) || qty < 1) return setValidation("Enter a quantity of at least 1.");
    setValidation(null);
    mutation.mutate({ resourceId, quantity: qty }, { onSuccess: () => setQuantity("") });
  }

  const apiError = mutation.error instanceof ApiError ? mutation.error : null;
  const field = "mt-1 w-full rounded border border-ink/30 bg-white px-3 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-steel";

  return (
    <form onSubmit={onSubmit} noValidate className="rounded border border-ink/15 bg-white p-4" aria-label="Borrow equipment">
      <h2 className="font-display text-xl font-semibold">Borrow equipment</h2>
      <label className="mt-3 block text-sm font-medium" htmlFor="resourceId">Equipment
        <select id="resourceId" className={field} value={resourceId} onChange={(e) => setResourceId(e.target.value)}>
          <option value="">Select equipment</option>
          {resources.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}{r.availableQuantity !== null ? ` (${r.availableQuantity} left)` : ""}
            </option>
          ))}
        </select>
      </label>
      <label className="mt-3 block text-sm font-medium" htmlFor="quantity">Quantity
        <input id="quantity" inputMode="numeric" className={field} value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      </label>

      {validation && <p role="alert" className="mt-3 text-sm font-medium text-signal">{validation}</p>}

      {/* Q2(a)3: the API's own message, shown next to the form */}
      {apiError && (
        <div role="alert" data-testid="api-error" className="mt-3 rounded border-l-4 border-signal bg-signal/10 p-3">
          <p className="font-semibold text-signal">
            {apiError.status === 409 ? "Cannot borrow this many" : "Loan not created"}
          </p>
          <p className="text-ink">{apiError.message}</p>
        </div>
      )}

      <button type="submit" disabled={mutation.isPending}
        className="mt-4 rounded bg-steel px-4 py-2 font-medium text-white hover:bg-steel/90 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-steel">
        {mutation.isPending ? "Saving..." : "Borrow"}
      </button>
    </form>
  );
}

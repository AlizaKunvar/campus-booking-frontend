"use client";
import BookingForm from "./BookingForm";
import StatusBadge from "./StatusBadge";
import { useMyBookings } from "@/lib/hooks";
import type { Resource } from "@/lib/types";

export default function DashboardClient({ resources }: { resources: Resource[] }) {
  const { data, isLoading, isError, error, refetch } = useMyBookings();

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_20rem]">
      <section aria-labelledby="loans-heading">
        <h2 id="loans-heading" className="font-display text-xl font-semibold">Your loans</h2>
        {isLoading && <p className="mt-3" role="status">Loading your loans...</p>}
        {isError && (
          <div role="alert" className="mt-3 rounded border-l-4 border-signal bg-signal/10 p-3">
            <p className="font-semibold text-signal">Could not load your loans</p>
            <p>{(error as Error).message}</p>
            <button onClick={() => refetch()} className="mt-2 rounded border border-ink/30 bg-white px-3 py-1">Try again</button>
          </div>
        )}
        {data && data.length === 0 && <p className="mt-3 text-ink/70">No loans yet. Pick equipment on the right to borrow it.</p>}
        <ul className="mt-3 space-y-2">
          {data?.map((b) => (
            <li key={b.id} data-testid="booking-item" className={`flex items-center justify-between rounded border border-ink/15 bg-white p-3 ${b.optimistic ? "opacity-60" : ""}`}>
              <div>
                <p className="font-medium">{b.resourceName}</p>
                <p className="text-sm text-ink/70">
                  {b.quantity} unit{b.quantity === 1 ? "" : "s"} · {new Date(b.createdAt).toLocaleDateString()}
                  {b.optimistic && " · saving..."}
                </p>
              </div>
              <StatusBadge status={b.status} />
            </li>
          ))}
        </ul>
      </section>
      <BookingForm resources={resources} />
    </div>
  );
}

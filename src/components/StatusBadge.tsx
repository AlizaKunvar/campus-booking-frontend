import type { BookingStatus } from "@/lib/types";

const tone: Record<BookingStatus, string> = {
  pending: "bg-amber/15 text-amber",
  confirmed: "bg-steel/15 text-steel",
  completed: "bg-ok/15 text-ok",
  cancelled: "bg-signal/10 text-signal",
};

export default function StatusBadge({ status }: { status: BookingStatus }) {
  return <span className={`rounded px-2 py-0.5 text-sm font-medium ${tone[status] ?? "bg-ink/10"}`}>{status}</span>;
}

import Link from "next/link";
import type { Resource } from "@/lib/types";

export function availabilityLabel(r: Pick<Resource, "availableQuantity" | "totalQuantity">) {
  if (r.availableQuantity === null) return "Availability unknown";
  if (r.availableQuantity === 0) return "None left";
  const of = r.totalQuantity !== null ? ` of ${r.totalQuantity}` : "";
  return `${r.availableQuantity}${of} units available`;
}

export default function ResourceCard({ resource }: { resource: Resource }) {
  const left = resource.availableQuantity;
  const tone = left === null ? "text-ink/60" : left === 0 ? "text-signal" : left <= 2 ? "text-amber" : "text-ok";
  return (
    <article className="flex flex-col rounded border border-ink/15 bg-white p-4">
      {resource.category && <p className="text-sm text-ink/60">{resource.category}</p>}
      <h2 className="font-display text-xl font-semibold">
        <Link href={`/resources/${resource.id}`} className="hover:underline">{resource.name}</Link>
      </h2>
      {resource.description && <p className="mt-1 line-clamp-2 text-sm text-ink/80">{resource.description}</p>}
      <p className={`mt-3 font-medium ${tone}`} data-testid="availability">{availabilityLabel(resource)}</p>
    </article>
  );
}

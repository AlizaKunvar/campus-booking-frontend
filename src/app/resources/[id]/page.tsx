import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchResource, fetchResources } from "@/lib/api";
import { availabilityLabel } from "@/components/ResourceCard";

// Q1: ISR. Pre-built for the first items, rebuilt in the background at most every 60 seconds.
export const revalidate = 60;
export const dynamicParams = true; // ids not pre-built are generated on first visit, then cached

export async function generateStaticParams() {
  try {
    const { data } = await fetchResources({ page: 1, limit: 20 }, { revalidate: 60 });
    return data.map((r) => ({ id: r.id }));
  } catch {
    return []; // API unreachable at build time: pages are generated on demand instead
  }
}

export default async function ResourceDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const resource = await fetchResource(id, { revalidate: 60 });
  if (!resource) notFound(); // API said 404 -> custom not-found page

  return (
    <article>
      <Link href="/resources" className="text-sm text-steel underline">All equipment</Link>
      {resource.category && <p className="mt-4 text-ink/60">{resource.category}</p>}
      <h1 className="text-3xl font-bold">{resource.name}</h1>
      <p className="mt-3 max-w-xl">{resource.description || "No description yet."}</p>
      <p className="mt-4 text-lg font-medium" data-testid="availability">{availabilityLabel(resource)}</p>
      <p className="mt-1 text-sm text-ink/60">Shown as of the last refresh (updated at most once a minute).</p>
      <Link href="/dashboard" className="mt-6 inline-block rounded bg-steel px-5 py-2.5 font-medium text-white">Borrow this</Link>
    </article>
  );
}

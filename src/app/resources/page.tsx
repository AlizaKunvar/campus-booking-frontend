import { fetchResources } from "@/lib/api";
import ResourceCard from "@/components/ResourceCard";
import Pagination from "@/components/Pagination";

export const metadata = { title: "Equipment" };
// Q1: SSR. Availability changes on every loan, so this page is rendered per request and never cached.
export const dynamic = "force-dynamic";

export default async function ResourcesPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const sp = await searchParams;
  const q = sp.q?.trim() || undefined;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

  let result: Awaited<ReturnType<typeof fetchResources>> | null = null;
  try {
    result = await fetchResources({ page, limit: 9, q }, "no-store");
  } catch { /* shown below */ }

  return (
    <div>
      <h1 className="text-3xl font-bold">Equipment</h1>
      <form action="/resources" className="mt-4 flex max-w-md gap-2" role="search">
        <label htmlFor="q" className="sr-only">Search equipment</label>
        <input id="q" name="q" defaultValue={q} placeholder="Search by name" className="w-full rounded border border-ink/30 bg-white px-3 py-2" />
        <button className="rounded bg-steel px-4 py-2 font-medium text-white">Search</button>
      </form>

      {!result && (
        <p role="alert" className="mt-6 rounded border-l-4 border-signal bg-signal/10 p-3">
          The equipment list could not be loaded. Check that the API is running, then reload.
        </p>
      )}
      {result && result.data.length === 0 && <p className="mt-6">No equipment matches{q ? ` "${q}"` : ""}.</p>}
      {result && result.data.length > 0 && (
        <>
          <p className="mt-4 text-sm text-ink/70">{result.meta.total} item{result.meta.total === 1 ? "" : "s"}</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {result.data.map((r) => <ResourceCard key={r.id} resource={r} />)}
          </div>
          <Pagination page={result.meta.page} totalPages={result.meta.totalPages} q={q} />
        </>
      )}
    </div>
  );
}

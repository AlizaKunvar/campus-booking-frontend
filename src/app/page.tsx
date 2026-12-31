import Link from "next/link";

// Q1: SSG. No data fetching, no cookies: built once at build time.
export const dynamic = "force-static";

export default function Home() {
  return (
    <div>
      <h1 className="max-w-2xl text-4xl font-bold leading-tight">Borrow lab equipment without the paper form.</h1>
      <p className="mt-4 max-w-xl text-lg text-ink/80">
        See which instruments and kits are on the shelf, request the units you need, and follow your loan from
        pending to completed. Staff confirm loans and hand the equipment over.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/resources" className="rounded bg-steel px-5 py-2.5 font-medium text-white hover:bg-steel/90">Browse equipment</Link>
        <Link href="/dashboard" className="rounded border border-steel px-5 py-2.5 font-medium text-steel hover:bg-white">My loans</Link>
        <Link href="/login" className="rounded px-5 py-2.5 font-medium text-steel underline">Sign in</Link>
      </div>
    </div>
  );
}

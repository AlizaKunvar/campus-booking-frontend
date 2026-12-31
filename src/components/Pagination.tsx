import Link from "next/link";

export default function Pagination({ page, totalPages, q }: { page: number; totalPages: number; q?: string }) {
  if (totalPages <= 1) return null;
  const href = (p: number) => `/resources?page=${p}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
  const btn = "rounded border border-ink/20 bg-white px-3 py-1.5 hover:bg-bench";
  const off = "rounded border border-ink/10 px-3 py-1.5 text-ink/30";
  return (
    <nav className="mt-6 flex items-center gap-3" aria-label="Pagination">
      {page > 1 ? <Link className={btn} href={href(page - 1)}>Previous</Link> : <span className={off}>Previous</span>}
      <span className="text-sm">Page {page} of {totalPages}</span>
      {page < totalPages ? <Link className={btn} href={href(page + 1)}>Next</Link> : <span className={off}>Next</span>}
    </nav>
  );
}

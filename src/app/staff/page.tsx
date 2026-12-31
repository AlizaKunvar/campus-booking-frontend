import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { fetchResources } from "@/lib/api";
import StaffStatusForm from "@/components/StaffStatusForm";
import { availabilityLabel } from "@/components/ResourceCard";

export const metadata = { title: "Staff" };
export const dynamic = "force-dynamic"; // SSR

export default async function StaffPage() {
  // Q2(b)3: role re-checked on the server; middleware is only the first gate
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/staff");
  if (session.user.role !== "staff") redirect("/dashboard");

  let items: Awaited<ReturnType<typeof fetchResources>>["data"] = [];
  try {
    items = (await fetchResources({ page: 1, limit: 100 }, "no-store")).data;
  } catch { /* table shows empty */ }

  return (
    <div>
      <h1 className="text-3xl font-bold">Staff desk</h1>
      <div className="mt-6 grid gap-8 md:grid-cols-[1fr_22rem]">
        <section aria-labelledby="stock">
          <h2 id="stock" className="font-display text-xl font-semibold">Stock on the shelf</h2>
          <table className="mt-3 w-full border-collapse bg-white text-left">
            <thead><tr className="border-b border-ink/20"><th className="p-2">Equipment</th><th className="p-2">Availability</th></tr></thead>
            <tbody>
              {items.map((r) => (
                <tr key={r.id} className="border-b border-ink/10"><td className="p-2">{r.name}</td><td className="p-2">{availabilityLabel(r)}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
        <StaffStatusForm />
      </div>
    </div>
  );
}

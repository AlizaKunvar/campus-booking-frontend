import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { fetchResources } from "@/lib/api";
import DashboardClient from "@/components/DashboardClient";

export const metadata = { title: "My loans" };
export const dynamic = "force-dynamic";

// Server Component shell (protected by middleware) + Client Component (TanStack Query) inside.
export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/dashboard");
  if (session.user.role === "staff") redirect("/staff");

  let resources: Awaited<ReturnType<typeof fetchResources>>["data"] = [];
  try {
    resources = (await fetchResources({ page: 1, limit: 100 }, "no-store")).data;
  } catch { /* the form simply shows an empty list */ }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">My loans</h1>
      <DashboardClient resources={resources} />
    </div>
  );
}

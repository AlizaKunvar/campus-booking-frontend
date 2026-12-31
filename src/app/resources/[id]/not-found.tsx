import Link from "next/link";

export default function ResourceNotFound() {
  return (
    <div>
      <h1 className="text-3xl font-bold">Equipment not found</h1>
      <p className="mt-2">There is no equipment with that ID. It may have been removed.</p>
      <Link href="/resources" className="mt-4 inline-block text-steel underline">See all equipment</Link>
    </div>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <div>
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-2">The page you opened does not exist.</p>
      <Link href="/" className="mt-4 inline-block text-steel underline">Back to the home page</Link>
    </div>
  );
}

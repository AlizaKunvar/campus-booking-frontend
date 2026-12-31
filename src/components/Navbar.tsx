"use client";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export default function Navbar() {
  const { data: session, status } = useSession();
  const role = session?.user?.role;
  const link = "px-3 py-2 rounded hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";
  return (
    <header className="bg-steel text-white">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-1 px-4 py-3" aria-label="Main">
        <Link href="/" className="mr-4 font-display text-lg font-bold">Lab Loan Desk</Link>
        <Link href="/resources" className={link}>Equipment</Link>
        {role === "student" && <Link href="/dashboard" className={link}>My loans</Link>}
        {role === "staff" && <Link href="/staff" className={link}>Staff</Link>}
        <span className="ml-auto flex items-center gap-3">
          {status === "authenticated" ? (
            <>
              <span className="text-sm text-white/80">{session.user?.name} ({role})</span>
              <button onClick={() => signOut({ callbackUrl: "/" })} className={link}>Sign out</button>
            </>
          ) : (
            <Link href="/login" className={link}>Sign in</Link>
          )}
        </span>
      </nav>
    </header>
  );
}

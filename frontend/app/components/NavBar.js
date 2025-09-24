"use client";
import Link from "next/link";
import { useSession, signOut, signIn } from "next-auth/react";

export default function NavBar() {
  const { data: session, status } = useSession();

  return (
    <header className="bg-white/80 backdrop-blur border-b sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-lg font-semibold text-gray-900">FB Auth Tutorial</Link>
          <nav className="hidden sm:flex items-center gap-4 text-sm text-gray-600">
            <Link href="/dashboard" className="hover:text-gray-900">Dashboard</Link>
            <Link href="/fb" className="hover:text-gray-900">SDK Test</Link>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          {status === "loading" && (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600" />
          )}
          {session ? (
            <>
              <span className="hidden sm:block text-sm text-gray-600">{session.user?.email || session.user?.name}</span>
              <button
                onClick={() => signOut()}
                className="px-3 py-1.5 rounded-md bg-gray-900 text-white text-sm hover:bg-gray-800"
              >
                Sign Out
              </button>
            </>
          ) : (
            <button
              onClick={() => signIn("facebook", { callbackUrl: "/dashboard" })}
              className="px-3 py-1.5 rounded-md bg-blue-600 text-white text-sm hover:bg-blue-700"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}



"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

export default function Home() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { data: session, status } = useSession();

  console.log(session);

  const isLoggedIn = !!session;

  useEffect(() => {
    fetch("/api/stats")
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="flex flex-col h-screen justify-center items-center text-3xl text-blue-700 ">
        Loading statistics...
      </div>
    );
  if (!stats)
    return <div className="p-4 text-red-500">Failed to load stats.</div>;

  return (
    <main className="h-screen flex flex-col gap-40 bg-slate-600  justify-center items-center">
      {isLoggedIn && (
        <h1 className="text-4xl text-white mb-2 p-4">
          Welcome{" "}
          <span className="text-pink-600">{session.user.name || "User"}</span> !
        </h1>
      )}
      <div className="flex w-full mx-auto">
        {/* Left Sidebar */}
        <aside className="w-64 p-4 bg-gray-950 hidden md:block">
          <h2 className="text-lg font-semibold mb-4">📁 Quick Links</h2>
          <ul className="space-y-2 text-sm">
            <li>
              <a href="/books" className="text-blue-600 hover:underline">
                View Books
              </a>
            </li>
            <li>
              <a href="/categories" className="text-blue-600 hover:underline">
                Manage Categories
              </a>
            </li>
            <li>
              <a href="/account" className="text-blue-600 hover:underline">
                My Account
              </a>
            </li>
          </ul>
        </aside>

        {/* Main Content */}
        <section className="flex-1 p-6">
          <h1 className="text-4xl font-bold mb-2 text-white text-center">
            🎓 Welcome to Civil Service University{" "}
            <span className="text-cyan-500">Library System</span>
          </h1>
          <p className="text-gray-900 mb-6">
            Empowering academic excellence through knowledge access.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <StatCard
              label="Total Books"
              value={stats?.booksCount}
              color="bg-blue-500"
            />
            <StatCard
              label="Available Books"
              value={stats?.availableCount}
              color="bg-green-500"
            />
            <StatCard
              label="Borrowed Books"
              value={stats?.borrowedCount}
              color="bg-yellow-500"
            />
            <StatCard
              label="Total Users"
              value={stats?.usersCount}
              color="bg-indigo-500"
            />
            <StatCard
              label="Admins"
              value={stats?.adminCount}
              color="bg-red-500"
            />
          </div>
        </section>

        {/* Right Sidebar */}
        <aside className="w-80 p-4 bg-gray-950 hidden lg:block">
          <h2 className="text-lg font-semibold mb-4">📢 Announcements</h2>
          <ul className="text-sm space-y-2 text-blue-600">
            <li>📅 New semester starts next week</li>
            <li>🔔 Book return deadline: Friday</li>
            <li>📅 New semester registration opens next week</li>
            <li>📖 Library hours extended on weekends</li>
          </ul>
        </aside>
      </div>
    </main>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div className={`rounded-xl shadow-md text-white ${color} p-6`}>
      <h3 className="text-xl font-semibold">{label}</h3>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}

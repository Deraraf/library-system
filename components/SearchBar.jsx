"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";

export default function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("search") || "";
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedQuery = query.trim();
    const url = trimmedQuery
      ? `/books?search=${encodeURIComponent(trimmedQuery)}`
      : "/books";
    router.push(url);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex items-center space-x-4">
        <div className="flex items-center justify-center space-x-4 bg-slate-300 px-3 rounded-full w-[700px]">
          <input
            aria-label="Search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full py-2 outline-none text-slate-900 placeholder:text-slate-400 rounded-full bg-slate-300"
            placeholder="Search by book title..."
          />
        </div>
        <button className="bg-blue-500 text-white px-4 py-2 rounded-md cursor-pointer">
          Search
        </button>
      </div>
    </form>
  );
}

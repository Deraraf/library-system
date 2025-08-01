"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function BorrowedPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [books, setBooks] = useState([]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }

    if (status === "authenticated") {
      fetch("/api/borrowed")
        .then((res) => res.json())
        .then((data) => setBooks(data));
    }
  }, [status]);

  return (
    <div className="flex justify-center items-center min-h-screen bg-slate-600">
      <div className="max-w-5xl mx-auto mt-10 p-6 bg-slate-800 text-white rounded shadow space-y-6 w-full">
        <h1 className="text-2xl font-bold">Borrowed Books</h1>
        {books.length === 0 ? (
          <p>You have not borrowed any books.</p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map((book) => (
              <li
                key={book.id}
                className="bg-slate-700 rounded-lg p-4 shadow hover:scale-105 transition-transform"
              >
                {book.coverUrl && (
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-full h-48 object-cover mb-4 rounded"
                  />
                )}
                <h2 className="text-lg font-semibold">{book.title}</h2>
                <p className="text-sm">Author: {book.author}</p>
                <p className="text-sm">Category: {book.category}</p>
                <p className="text-sm text-gray-300">{book.description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

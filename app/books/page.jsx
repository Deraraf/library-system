"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";

export default function BooksPage() {
  const { data: session } = useSession();
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchTerm = searchParams.get("search")?.toLowerCase() || "";

  useEffect(() => {
    const fetchBooks = async () => {
      const res = await fetch("/api/books");
      const data = await res.json();
      setBooks(data);
      setLoading(false);
    };
    fetchBooks();
  }, []);

  useEffect(() => {
    if (!searchTerm) {
      setFilteredBooks(books);
    } else {
      const filtered = books.filter((book) =>
        book.title.toLowerCase().includes(searchTerm)
      );
      setFilteredBooks(filtered);
    }
  }, [books, searchTerm]);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this book?")) return;
    const res = await fetch(`/api/books/${id}`, { method: "DELETE" });
    if (res.ok) {
      setBooks((prev) => prev.filter((book) => book.id !== id));
    } else {
      alert("Failed to delete book");
    }
  };

  const handleBorrow = async (bookId) => {
    const res = await fetch(`/api/book/borrow/${bookId}`, {
      method: "PATCH",
    });

    const data = await res.json();

    if (res.ok) {
      alert("Book borrowed successfully!");
      location.reload();
    } else {
      alert(data.error || "Failed to borrow book.");
    }
  };

  if (loading) {
    return (
      <p className="flex flex-col h-screen justify-center items-center text-3xl text-blue-700">
        Loading books...
      </p>
    );
  }

  return (
    <div className="flex flex-col min-h-screen items-center justify-center py-10 bg-slate-600">
      <div className="max-w-6xl mx-auto px-4 py-10 w-full">
        <h1 className="text-3xl font-bold text-center mb-10 text-white">
          All Books
        </h1>

        {filteredBooks.length === 0 ? (
          <p className="text-center text-white">No books found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBooks.map((book) => (
              <div
                key={book.id}
                className="bg-white dark:bg-slate-800 rounded-lg shadow-md overflow-hidden hover:shadow-xl transform hover:scale-105 transition-transform duration-300"
              >
                {book.coverUrl && (
                  <Image
                    src={book.coverUrl}
                    alt={book.title}
                    width={400}
                    height={250}
                    className="w-full aspect-[3/2] object-cover"
                  />
                )}
                <div className="p-3 text-sm">
                  <h2 className="text-lg font-semibold truncate">
                    {book.title}
                  </h2>
                  <p className="text-gray-500 dark:text-gray-300">
                    {book.author} • {book.category}
                  </p>
                  <p className="text-xs mt-1 text-gray-400">
                    {book.available ? "✅ Available" : "❌ Not Available"}
                  </p>
                  <p className="mt-2 text-gray-600 dark:text-gray-200 line-clamp-3">
                    {book.description}
                  </p>

                  <button
                    onClick={() => handleBorrow(book.id)}
                    disabled={!book.available}
                    className={`px-4 py-2 rounded text-white ${
                      book.available
                        ? "bg-green-600 hover:bg-green-700"
                        : "bg-gray-500 cursor-not-allowed"
                    }`}
                  >
                    {book.available ? "Borrow" : "Unavailable"}
                  </button>

                  {session?.user?.role === "ADMIN" && (
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => router.push(`/books/edit/${book.id}`)}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 text-xs rounded"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(book.id)}
                        className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 text-xs rounded"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

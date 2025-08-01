export default function BookList({ books }) {
  if (books.length === 0) {
    return <p>No books found.</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {books.map((book) => (
        <div key={book.id} className="border p-4 rounded shadow">
          <h2 className="text-xl font-semibold">{book.title}</h2>
          <p className="text-sm text-gray-600">by {book.author}</p>
          <p className="text-sm mt-2">
            {book.available
              ? "Available"
              : `Borrowed by ${book.borrower?.name || "someone"}`}
          </p>
        </div>
      ))}
    </div>
  );
}

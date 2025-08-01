"use client";

import { useState } from "react";
import SearchBar from "./SearchBar";
import BookList from "./BookList";

export default function SearchClient({ initialBooks }) {
  const [books, setBooks] = useState(initialBooks);

  const searchBooks = async (query) => {
    const res = await fetch(`/api/books?q=${encodeURIComponent(query)}`);
    const data = await res.json();
    setBooks(data);
  };

  return (
    <>
      <SearchBar onSearch={searchBooks} />
      <BookList books={books} />
    </>
  );
}

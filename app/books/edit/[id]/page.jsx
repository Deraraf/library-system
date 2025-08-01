"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Image from "next/image";

const categoryOptions = [
  "science",
  "technology",
  "business",
  "sports",
  "art",
  "fiction",
  "history",
];

export default function EditBookPage() {
  const { id } = useParams();
  const router = useRouter();
  const [book, setBook] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    author: "",
    description: "",
    category: "",
    available: false,
    cover: null,
  });

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const res = await fetch(`/api/books/${id}`);
        const data = await res.json();
        setBook(data);
        setFormData({
          title: data.title,
          author: data.author,
          description: data.description,
          category: data.category,
          available: data.available,
          cover: null,
        });
      } catch (err) {
        console.error("Error fetching book:", err);
      }
    };

    fetchBook();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (type === "file") {
      const file = files[0];
      setFormData((prev) => ({ ...prev, cover: file }));
      if (file) {
        setImagePreview(URL.createObjectURL(file));
      }
    } else if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    for (const key in formData) {
      if (formData[key] !== null) {
        data.append(key, formData[key]);
      }
    }

    const res = await fetch(`/api/books/${id}`, {
      method: "PUT",
      body: data,
    });

    if (res.ok) {
      alert("Book updated successfully!");
      router.push("/books");
    } else {
      const err = await res.json();
      alert(err.error || "Failed to update book");
    }
  };

  if (!book) return <p className="text-white p-4">Loading book...</p>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-600 ">
      <div className="max-w-2xl mx-auto pl-20 pr-20 py-10 bg-slate-900 text-white rounded shadow">
        <h1 className="text-2xl font-bold mb-4">Edit Book</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1">Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded bg-slate-800 text-white"
              required
            />
          </div>

          <div>
            <label className="block mb-1">Author</label>
            <input
              type="text"
              name="author"
              value={formData.author}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded bg-slate-800 text-white"
              required
            />
          </div>

          <div>
            <label className="block mb-1">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded bg-slate-800 text-white"
              rows={4}
            />
          </div>

          <div>
            <label className="block mb-1">Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded bg-slate-800 text-white"
              required
            >
              <option value="">Select a category</option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="available"
              checked={formData.available}
              onChange={handleChange}
              id="available"
            />
            <label htmlFor="available">Available</label>
          </div>

          <div>
            <label className="block mb-1">Cover Image</label>
            <input
              type="file"
              name="cover"
              accept="image/*"
              onChange={handleChange}
              className="file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 w-full"
            />
            <div className="mt-2">
              {imagePreview ? (
                <Image
                  src={imagePreview}
                  alt="New Cover Preview"
                  width={100}
                  height={100}
                  className="rounded"
                />
              ) : book.coverUrl ? (
                <Image
                  src={book.coverUrl}
                  alt="Current Cover"
                  width={100}
                  height={100}
                  className="rounded"
                />
              ) : null}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded font-semibold"
          >
            Update Book
          </button>
        </form>
      </div>
    </div>
  );
}

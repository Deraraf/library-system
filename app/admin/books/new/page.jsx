"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function BookPost() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [formData, setFormData] = useState({
    title: "",
    author: "",
    description: "",
    category: "",
    available: true,
    cover: null,
    previewUrl: "",
  });

  const [uploadProgress, setUploadProgress] = useState(0);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    return () => {
      if (formData.previewUrl) {
        URL.revokeObjectURL(formData.previewUrl);
      }
    };
  }, [formData.previewUrl]);

  if (status === "loading") return <p>Loading...</p>;
  if (!session || session.user.role !== "ADMIN") {
    router.push("/");
    return null;
  }

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else if (type === "file") {
      const file = files[0];
      if (!file) return;

      const validTypes = ["image/jpeg", "image/png", "image/webp"];
      const maxSize = 10 * 1024 * 1024; // 10MB

      if (!validTypes.includes(file.type)) {
        alert("Invalid file type! Use JPG, PNG, or WEBP,JFIF.");
        setSuccess(false);
        return;
      }

      if (file.size > maxSize) {
        alert("File too large! Max 10MB allowed.");
        setSuccess(false);
        return;
      }

      setFormData((prev) => ({
        ...prev,
        cover: file,
        previewUrl: URL.createObjectURL(file),
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (key !== "previewUrl" && value !== null) {
        form.append(key, value);
      }
    });

    try {
      setUploadProgress(0);

      const response = await axios.post("/api/books", form, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (event) => {
          if (event.lengthComputable) {
            const percent = Math.round((event.loaded * 100) / event.total);
            setUploadProgress(percent);
          }
        },
      });

      if (response.status === 201) {
        alert("Book added successfully!");
        router.push("/books");
      } else {
        alert("Upload failed.");
        setUploadProgress(0);
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert("Upload failed.");
      setUploadProgress(0);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-600">
      <div className="flex flex-col justify-center items-center max-w-2xl w-full mx-auto p-6 bg-slate-900 shadow-md rounded-lg">
        <h2 className="text-2xl font-bold mb-4 text-white">Add New Book</h2>
        <form
          onSubmit={handleSubmit}
          encType="multipart/form-data"
          className="space-y-4 w-full"
        >
          <input
            name="title"
            type="text"
            placeholder="Book Title"
            value={formData.title}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded"
            required
          />
          <input
            name="author"
            type="text"
            placeholder="Author"
            value={formData.author}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded"
            required
          />
          <textarea
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded"
          ></textarea>

          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded"
          >
            <option value="" className="bg-slate-500">
              Select Category
            </option>
            <option value="science" className="bg-slate-500">
              Science
            </option>
            <option value="technology" className="bg-slate-500">
              Technology
            </option>
            <option value="business" className="bg-slate-500">
              Business
            </option>
            <option value="sports" className="bg-slate-500">
              Sports
            </option>
            <option value="art" className="bg-slate-500">
              Art
            </option>
            <option value="fiction" className="bg-slate-500">
              Fiction
            </option>
            <option value="history" className="bg-slate-500">
              History
            </option>
          </select>

          <div className="flex items-center space-x-2 text-white">
            <input
              name="available"
              type="checkbox"
              checked={formData.available}
              onChange={handleChange}
            />
            <label htmlFor="available">Available</label>
          </div>

          {/* Drag & Drop File Upload */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files[0];
              if (file) {
                const dummyEvent = {
                  target: {
                    name: "cover",
                    type: "file",
                    files: [file],
                  },
                };
                handleChange(dummyEvent);
              }
            }}
            className="w-full border-2 border-dashed border-gray-400 rounded p-4 text-center text-white cursor-pointer hover:bg-slate-800"
          >
            <p className="mb-2">
              Drag & drop a book cover image here, or click below
            </p>

            <div className="flex items-center justify-between bg-slate-400 text-gray-800 rounded border border-gray-300 px-4 py-2">
              <label
                htmlFor="file-upload"
                className="cursor-pointer font-semibold bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Choose File
              </label>
              <span className="ml-4 text-sm truncate">
                {formData.cover?.name || "No file selected"}
              </span>
            </div>

            <input
              id="file-upload"
              name="cover"
              type="file"
              accept="image/*"
              onChange={handleChange}
              className="hidden"
            />

            {formData.previewUrl && (
              <div className="mt-4">
                <p className="text-white text-sm mb-1">Preview:</p>
                <img
                  src={formData.previewUrl}
                  alt="Book Cover Preview"
                  className="w-40 h-auto rounded shadow-md border border-gray-300"
                />
              </div>
            )}
          </div>

          {/* Upload Progress Bar */}
          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="w-full bg-gray-700 rounded h-2 overflow-hidden">
              <div
                className="bg-blue-600 h-full transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          )}

          <button
            type="submit"
            className="bg-blue-600 w-full hover:bg-blue-700 text-white px-4 py-2 rounded"
          >
            Add Book
          </button>
        </form>
      </div>
    </div>
  );
}

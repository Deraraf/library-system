"use client";

import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";

export default function AccountPage() {
  const { data: session } = useSession();
  const [form, setForm] = useState({ name: "", email: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session?.user) {
      setForm({ name: session.user.name || "", email: session.user.email });
    }
  }, [session]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    setLoading(true);
    const res = await fetch(`/api/user/${session.user.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    alert(data.error || "Profile updated");
  };

  const handleDelete = async () => {
    const confirm = window.confirm(
      "Are you sure you want to delete your account?"
    );
    if (!confirm) return;

    const res = await fetch(`/api/user/${session.user.id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      signOut();
    } else {
      alert("Failed to delete account");
    }
  };

  if (!session) return <p className="text-white">Loading...</p>;

  return (
    <div className="flex justify-center items-center h-screen bg-slate-600 ">
      <div className="max-w-md mx-auto mt-10 bg-slate-900 p-6 rounded shadow text-white space-y-4">
        <h1 className="text-2xl font-bold">Manage Account</h1>
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          className="w-full p-2 rounded "
          placeholder="Name"
        />
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          className="w-full p-2 rounded "
          placeholder="Email"
        />
        <button
          onClick={handleUpdate}
          className="bg-blue-600 w-full py-2 rounded text-white"
          disabled={loading}
        >
          {loading ? "Updating..." : "Update Profile"}
        </button>
        <button
          onClick={handleDelete}
          className="bg-red-600 w-full py-2 rounded text-white"
        >
          Delete Account
        </button>
      </div>
    </div>
  );
}

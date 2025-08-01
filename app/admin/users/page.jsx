"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

export default function UsersPage() {
  const { data: session } = useSession();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingUserId, setEditingUserId] = useState(null);
  const [formData, setFormData] = useState({ name: "", role: "USER" });

  useEffect(() => {
    const fetchUsers = async () => {
      const res = await fetch("/api/users");
      const data = await res.json();
      setUsers(data);
      setLoading(false);
    };
    fetchUsers();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure to delete?")) return;
    await fetch(`/api/users/${id}`, { method: "DELETE" });
    setUsers(users.filter((u) => u.id !== id));
  };

  const startEdit = (user) => {
    setEditingUserId(user.id);
    setFormData({ name: user.name || "", role: user.role });
  };

  const handleUpdate = async () => {
    await fetch(`/api/users/${editingUserId}`, {
      method: "PUT",
      body: JSON.stringify(formData),
      headers: { "Content-Type": "application/json" },
    });
    setEditingUserId(null);
    const res = await fetch("/api/users");
    const updated = await res.json();
    setUsers(updated);
  };

  if (!session || session.user.role !== "ADMIN") {
    return <p className="p-10 text-red-600 text-xl">Access denied</p>;
  }

  return (
    <div className="h-screen  bg-slate-600 py-10">
      <div className="p-8 max-w-10xl mx-auto text-white">
        <h1 className="text-3xl font-bold mb-6 text-center">User Management</h1>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="overflow-x-auto bg-gray-800 rounded-lg shadow-lg">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-gray-700">
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-gray-700 text-center"
                  >
                    <td className="p-3">
                      {editingUserId === user.id ? (
                        <input
                          value={formData.name}
                          onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                          }
                          className="px-2 py-1 rounded text-black"
                        />
                      ) : (
                        user.name || "—"
                      )}
                    </td>
                    <td className="p-3">{user.email}</td>
                    <td className="p-3">
                      {editingUserId === user.id ? (
                        <select
                          value={formData.role}
                          onChange={(e) =>
                            setFormData({ ...formData, role: e.target.value })
                          }
                          className="px-2 py-1 rounded text-black"
                        >
                          <option value="USER">USER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      ) : (
                        user.role
                      )}
                    </td>
                    <td className="p-3 space-x-2">
                      {editingUserId === user.id ? (
                        <>
                          <button
                            onClick={handleUpdate}
                            className="bg-blue-500 px-3 py-1 rounded text-white"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingUserId(null)}
                            className="bg-gray-500 px-3 py-1 rounded text-white"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => startEdit(user)}
                            className="bg-yellow-500 px-3 py-1 rounded text-white"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(user.id)}
                            className="bg-red-600 px-3 py-1 rounded text-white"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";

export default function UsersPage() {
  const [users] = useState([
    { id: 1, name: "Alice", role: "Admin" },
    { id: 2, name: "Bob", role: "User" },
  ]);

  return (
    <main className="p-6">
      <h1 className="text-3xl font-bold mb-6">Users</h1>
      <div className="grid gap-4">
        {users.map((user) => (
          <div
            key={user.id}
            className="bg-white shadow p-4 rounded flex justify-between items-center"
          >
            <div>
              <p className="font-semibold">{user.name}</p>
              <p className="text-sm text-gray-500">{user.role}</p>
            </div>
            <button className="text-red-500 hover:text-red-700">Delete</button>
          </div>
        ))}
      </div>
    </main>
  );
}

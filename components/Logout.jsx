"use client";
import { signOut } from "next-auth/react";

export function SignOut() {
  return (
    <button
      className="text-orange-600 cursor-pointer hover:text-orange-500"
      onClick={() => signOut()}
    >
      SignOut
    </button>
  );
}

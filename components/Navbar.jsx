"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { SignOut } from "./Logout";
import { useSession } from "next-auth/react";
import {
  adminLinks,
  commonLinks,
  guestLinks,
  userLinks,
} from "@/constants/navItems";
import SearchBar from "./SearchBar";

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const isBooksPage = pathname === "/books";

  const userRole = session?.user?.role;
  const isLoggedIn = !!session;

  return (
    <nav className="bg-blue-700 text-white shadow-md w-full fixed">
      <div className="px-3 py-2 flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold cursor-pointer">
          📚 Library System
        </Link>

        {isBooksPage && <SearchBar />}

        <ul className="flex space-x-6 items-center">
          {/* Always visible links */}
          {commonLinks.map(({ label, href }) => (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "hover:underline transition",
                  pathname === href && "underline font-semibold"
                )}
              >
                {label}
              </Link>
            </li>
          ))}

          {/* Role-based links */}
          {isLoggedIn &&
            userRole === "USER" &&
            userLinks.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    "hover:underline transition",
                    pathname === href && "underline font-semibold"
                  )}
                >
                  {label}
                </Link>
              </li>
            ))}

          {isLoggedIn &&
            userRole === "ADMIN" &&
            adminLinks.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    "hover:underline transition",
                    pathname === href && "underline font-semibold"
                  )}
                >
                  {label}
                </Link>
              </li>
            ))}

          {/* Auth buttons */}
          {isLoggedIn ? (
            <li>
              <SignOut />
            </li>
          ) : (
            guestLinks.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    "hover:underline transition",
                    pathname === href && "underline font-semibold",
                    href === "/login" && "text-green-300",
                    href === "/register" && "text-yellow-300"
                  )}
                >
                  {label}
                </Link>
              </li>
            ))
          )}
        </ul>
      </div>
    </nav>
  );
}

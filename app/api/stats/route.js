// File: app/api/stats/route.ts

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const [booksCount, usersCount, borrowedCount, availableCount, adminCount] =
      await Promise.all([
        prisma.book?.count(),
        prisma.user?.count(),
        prisma.book?.count({ where: { available: false } }),
        prisma.book?.count({ where: { available: true } }),
        prisma.user?.count({ where: { role: "ADMIN" } }),
      ]);

    return NextResponse.json({
      booksCount,
      usersCount,
      borrowedCount,
      availableCount,
      adminCount,
    });
  } catch (error) {
    console.error("Failed to load stats:", error);
    return NextResponse.json(
      { error: "Failed to load stats" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";

export async function PATCH(_req, { params }) {
  const { id } = await params;
  const session = await auth();
  if (!session || !session.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const book = await prisma.book.findUnique({
    where: { id },
  });

  if (!book || !book.available) {
    return NextResponse.json({ error: "Book not available" }, { status: 400 });
  }

  const updated = await prisma.book.update({
    where: { id: params.id },
    data: {
      borrowerId: user.id,
      available: false,
    },
  });

  return NextResponse.json(updated);
}

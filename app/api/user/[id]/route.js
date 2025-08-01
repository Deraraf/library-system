import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(_, { params }) {
  const { id } = await params;
  const user = await prisma.user.findUnique({
    where: { id },
  });

  if (!user)
    return NextResponse.json({ error: "User not found" }, { status: 404 });

  return NextResponse.json(user);
}

export async function PUT(req, { params }) {
  const { id } = await params;
  const data = await req.json();

  console.log(data);

  // Check if the user exists
  const user = await prisma.user.findUnique({
    where: { id },
  });

  if (!user)
    return NextResponse.json({ error: "User not found" }, { status: 404 });

  try {
    const updated = await prisma.user.update({
      where: { id },
      data: {
        name: data.name,
        email: data.email,
        // Optionally password, after hashing
      },
    });

    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: "Update failed" }, { status: 400 });
  }
}

export async function DELETE(_, { params }) {
  const { id } = await params;
  try {
    await prisma.user.delete({
      where: { id },
    });
    return NextResponse.json({ message: "User deleted" });
  } catch (err) {
    return NextResponse.json({ error: "Delete failed" }, { status: 400 });
  }
}

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { writeFile } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { auth } from "@/auth";

export async function GET(req, context) {
  const { params } = await context;
  const { id } = await params;

  try {
    const book = await prisma.book.findUnique({
      where: { id },
    });

    if (!book) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 });
    }

    return NextResponse.json(book, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to fetch book" },
      { status: 500 }
    );
  }
}

export async function PUT(req, context) {
  const { params } = await context;
  const { id } = await params;

  const session = await auth();

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const title = formData.get("title");
  const author = formData.get("author");
  const description = formData.get("description");
  const category = formData.get("category");
  const available = formData.get("available") === "true";
  const coverFile = formData.get("cover");

  try {
    let coverUrl = null;

    if (
      coverFile &&
      typeof coverFile === "object" &&
      "arrayBuffer" in coverFile
    ) {
      const buffer = Buffer.from(await coverFile.arrayBuffer());
      const fileName = `${uuidv4()}-${coverFile.name.replace(/\s+/g, "-")}`;
      const filePath = path.join(process.cwd(), "public/uploads", fileName);

      await writeFile(filePath, buffer);
      coverUrl = `/uploads/${fileName}`;
    }

    const updatedBook = await prisma.book.update({
      where: { id },
      data: {
        title,
        author,
        description,
        category,
        available,
        ...(coverUrl && { coverUrl }),
      },
    });

    return NextResponse.json({ success: true, book: updatedBook });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to update book" },
      { status: 500 }
    );
  }
}

export async function DELETE(req, { params }) {
  const session = await auth();

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    await prisma.book.delete({ where: { id: params.id } });
    return NextResponse.json({ message: "Book deleted" }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete book" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/jfif"];

export async function POST(req) {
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
  const cover = formData.get("cover");

  let coverUrl = null;

  if (cover && typeof cover === "object" && "arrayBuffer" in cover) {
    const bytes = await cover.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Validate file size
    if (buffer.length > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File too large" }, { status: 400 });
    }

    // Validate MIME type
    if (!ALLOWED_TYPES.includes(cover.type)) {
      return NextResponse.json({ error: "Invalid file type" }, { status: 400 });
    }

    // Sanitize and build path
    const filename = `${uuidv4()}-${cover.name.replace(/\s+/g, "_")}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");

    // Ensure folder exists
    await mkdir(uploadDir, { recursive: true });

    const filePath = path.join(uploadDir, filename);
    await writeFile(filePath, buffer);
    coverUrl = `/uploads/${filename}`;
  }

  try {
    const book = await prisma.book.create({
      data: {
        title,
        author,
        description,
        category,
        available,
        coverUrl,
      },
    });

    return NextResponse.json(book, { status: 201 });
  } catch (err) {
    console.error("Book creation failed:", err);
    return NextResponse.json(
      { error: "Failed to create book" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const books = await prisma.book.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(books);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch books" },
      { status: 500 }
    );
  }
}

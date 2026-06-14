import { NextResponse } from "next/server";
import db_connect from "@/lib/db";
import { gallery } from "@/app/api/models/gallery";
import { upload_image } from "@/lib/cloudinary";

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: Request) {
  try {
    await db_connect();

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "9", 10);
    const skip = (page - 1) * limit;

    const query = category && category !== "all" ? { category } : {};

    const photos = await gallery
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return NextResponse.json(photos, { status: 200 });
  } catch (error) {
    console.error("GET GALLERY ERROR:", error);
    return NextResponse.json(
      { error: "Failed to fetch gallery" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await db_connect();

    const { image, title, category } = await req.json();

    if (!image || !title || !category) {
      return NextResponse.json(
        { error: "Missing required fields: image, title, or category" },
        { status: 400 }
      );
    }

    const uploaded = await upload_image(image, "gallery");

    if (!uploaded?.url || !uploaded?.public_id) {
      throw new Error("Cloudinary upload failed");
    }

    const newPhoto = await gallery.create({
      title: title.trim(),
      category: category.toLowerCase(),
      image_url: uploaded.url,
      image_id: uploaded.public_id,
    });

    return NextResponse.json(newPhoto, { status: 201 });
  } catch (error) {
    console.error("UPLOAD ERROR:", error);
    return NextResponse.json(
      { error: "Gallery upload failed" },
      { status: 500 }
    );
  }
}
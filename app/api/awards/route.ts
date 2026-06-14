import { NextResponse } from "next/server";
import db_connect from "@/lib/db";
import { Award } from "@/app/api/models/award";
import { upload_image } from "@/lib/cloudinary";

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    await db_connect();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.max(1, parseInt(searchParams.get("limit") || "8", 10));
    const skip = (page - 1) * limit;

    const total_awards = await Award.countDocuments({});

    const awards = await Award.find({})
      .sort({ order: 1, year: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return NextResponse.json(
      {
        data: awards,
        pagination: {
          total: total_awards,
          page,
          limit,
          total_pages: Math.ceil(total_awards / limit)
        }
      },
      { 
        status: 200,
        headers: {
          'Cache-Control': 'no-store, max-age=0, must-revalidate',
        },
      }
    );
  } catch (error) {
    console.error("GET Awards Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch awards catalog" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await db_connect();

    const body = await request.json();
    const { title, description, image, year, category, order } = body;

    const missingFields = [];
    if (!title) missingFields.push('title');
    if (!description) missingFields.push('description');
    if (!image) missingFields.push('image');
    if (!year) missingFields.push('year');
    if (!category) missingFields.push('category');

    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(', ')}` },
        { status: 400 }
      );
    }

    const validCategories = ["trophy award", "certifications"];
    if (!validCategories.includes(category.toLowerCase())) {
      return NextResponse.json(
        { error: "Invalid category. Allowed: 'trophy award', 'certifications'" },
        { status: 400 }
      );
    }

    const currentYear = new Date().getFullYear();
    if (year < 1900 || year > currentYear + 5) {
      return NextResponse.json(
        { error: `Year must be between 1900 and ${currentYear + 5}` },
        { status: 400 }
      );
    }

    let uploadedImage;
    try {
      uploadedImage = await upload_image(image, "awards");
      
      if (!uploadedImage?.url || !uploadedImage?.public_id) {
        throw new Error("Invalid upload response");
      }
    } catch (uploadError) {
      console.error("Cloudinary Upload Error:", uploadError);
      return NextResponse.json(
        { error: "Cloudinary media upload failed. Please try again." },
        { status: 500 }
      );
    }

    const newAward = await Award.create({
      title: title.trim(),
      description: description.trim(),
      image_url: uploadedImage.url,
      image_id: uploadedImage.public_id,
      year: Number(year),
      category: category.toLowerCase(),
      order: order !== undefined ? Number(order) : 999,
    });

    return NextResponse.json(newAward, { status: 201 });
    
  } catch (error) {
    console.error("POST Award Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error during transaction" },
      { status: 500 }
    );
  }
}
import { NextResponse } from "next/server";
import db_connect from "@/lib/db";
import { service } from "@/app/api/models/service";

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    await db_connect();

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.max(1, parseInt(searchParams.get("limit") || "8", 10));
    const skip = (page - 1) * limit;

    const total_services = await service.countDocuments({});

    const services = await service
      .find({})
      .sort({ order: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return NextResponse.json(
      {
        data: services,
        pagination: {
          total: total_services,
          page,
          limit,
          total_pages: Math.ceil(total_services / limit)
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
    console.error("GET Services Error:", error);
    return NextResponse.json(
      { error: "Unable to fetch services" },
      { status: 500 }
    );
  }
}
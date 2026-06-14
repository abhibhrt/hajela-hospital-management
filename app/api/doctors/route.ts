import { NextResponse } from "next/server";
import db_connect from "@/lib/db";
import { doctor } from "../models/doctor";

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    await db_connect();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.max(1, parseInt(searchParams.get("limit") || "6", 10));
    const skip = (page - 1) * limit;

    const total_doctors = await doctor.countDocuments({});

    const doctors = await doctor
      .find({})
      .select('-__v')
      .sort({ order: 1, name: 1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return NextResponse.json(
      {
        data: doctors,
        pagination: {
          total: total_doctors,
          page,
          limit,
          total_pages: Math.ceil(total_doctors / limit)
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
    console.error("Doctors API Error:", error);
    return NextResponse.json(
      { error: "Unable to fetch doctors" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await db_connect();
    const body = await request.json();
    
    const { 
      name, 
      slug, 
      role, 
      degree, 
      experience, 
      about, 
      image_url, 
      expertise, 
      department, 
      opd_timing, 
      appointment_number 
    } = body;

    if (!name || !slug || !role) {
      return NextResponse.json(
        { error: "Name, slug and role are required" },
        { status: 400 }
      );
    }

    const existingDoctor = await doctor.findOne({ slug });
    if (existingDoctor) {
      return NextResponse.json(
        { error: "Doctor with this slug already exists" },
        { status: 400 }
      );
    }

    const newDoctor = await doctor.create({
      name,
      slug,
      role,
      degree: degree || "",
      experience: experience || "",
      about: about || "",
      image_url: image_url || "",
      expertise: expertise || [],
      department: department || "",
      opd_timing: opd_timing || "",
      appointment_number: appointment_number || "",
      order: 999,
    });

    return NextResponse.json(newDoctor, { status: 201 });
  } catch (error) {
    console.error("POST Doctor Error:", error);
    return NextResponse.json(
      { error: "Failed to create doctor" },
      { status: 500 }
    );
  }
}
import { NextResponse } from 'next/server';
import db_connect from '@/lib/db';
import { department } from '@/app/api/models/department';
import { upload_image, delete_image } from '@/lib/cloudinary';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    await db_connect();

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.max(1, parseInt(searchParams.get('limit') || '6', 10));
    const skip = (page - 1) * limit;
    
    const total_departments = await department.countDocuments({});

    const depts = await department
      .find({})
      .select('-__v')
      .sort({ order: 1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return NextResponse.json(
      {
        data: depts,
        pagination: {
          total: total_departments,
          page,
          limit,
          total_pages: Math.ceil(total_departments / limit)
        }
      },
      { 
        status: 200,
        headers: {
          'Cache-Control': 'no-store, max-age=0, must-revalidate',
        }
      }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'Failed to fetch departments' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await db_connect();
    
    const body = await req.json();
    const { image, ...rest } = body;

    if (!rest.name || !rest.slug) {
      return NextResponse.json(
        { error: 'Name and slug are required' },
        { status: 400 }
      );
    }

    const existing = await department.findOne({ slug: rest.slug });
    if (existing) {
      return NextResponse.json(
        { error: 'Department with this slug already exists' },
        { status: 400 }
      );
    }

    let image_data = { url: "", public_id: "" };
    if (image) {
      image_data = await upload_image(image, "departments");
    }

    const new_dept = await department.create({
      ...rest,
      image_url: image_data.url,
      image_id: image_data.public_id
    });

    return NextResponse.json(new_dept, { status: 201 });
    
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'Department creation failed' },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    await db_connect();
    
    const body = await req.json();
    const { id, image, ...rest } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'ID required' },
        { status: 400 }
      );
    }

    const current = await department.findById(id);
    if (!current) {
      return NextResponse.json(
        { error: 'Department not found' },
        { status: 404 }
      );
    }

    if (rest.slug && rest.slug !== current.slug) {
      const existing = await department.findOne({ 
        slug: rest.slug, 
        _id: { $ne: id } 
      });
      if (existing) {
        return NextResponse.json(
          { error: 'Department with this slug already exists' },
          { status: 400 }
        );
      }
    }

    let image_data = { 
      url: current.image_url, 
      public_id: current.image_id 
    };
    
    if (image) {
      if (current.image_id) {
        await delete_image(current.image_id);
      }
      image_data = await upload_image(image, "departments");
    }

    const updated = await department.findByIdAndUpdate(
      id,
      {
        ...rest,
        image_url: image_data.url,
        image_id: image_data.public_id
      },
      { new: true, runValidators: true }
    );

    return NextResponse.json(updated);
    
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'Update failed' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    await db_connect();
    
    const { id } = await req.json();
    
    if (!id) {
      return NextResponse.json(
        { error: 'ID required' },
        { status: 400 }
      );
    }

    const current = await department.findById(id);
    if (!current) {
      return NextResponse.json(
        { error: 'Department not found' },
        { status: 404 }
      );
    }

    if (current.image_id) {
      await delete_image(current.image_id);
    }

    await department.findByIdAndDelete(id);
    
    return NextResponse.json({ 
      success: true,
      message: 'Department deleted successfully'
    });
    
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'Delete failed' },
      { status: 500 }
    );
  }
}
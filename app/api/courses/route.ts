import { NextRequest, NextResponse } from 'next/server';
import { CourseController } from '@/lib/controllers/courseController';
import { authenticate } from '@/lib/middleware/auth';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const user = await authenticate(request);
    const userId = user?.id?.toString() || request.headers.get('x-user-id') || 'demo-user';

    const { searchParams } = new URL(request.url);
    const filters = {
      status: searchParams.get('status') || undefined,
      category: searchParams.get('category') || undefined,
      search: searchParams.get('search') || undefined,
    };

    const courses = await CourseController.getAllCourses(userId, filters);

    return NextResponse.json({
      success: true,
      courses
    });
  } catch (error: any) {
    console.error('Error fetching courses:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch courses' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await authenticate(request);
    const userId = user?.id?.toString() || request.headers.get('x-user-id') || 'demo-user';

    const courseData = await request.json();
    const course = await CourseController.createCourse(courseData, userId);

    return NextResponse.json({
      success: true,
      course
    }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating course:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create course' },
      { status: 400 }
    );
  }
}
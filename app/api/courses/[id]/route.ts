import { NextRequest, NextResponse } from 'next/server';
import { CourseController } from '@/lib/controllers/courseController';
import { authenticate } from '@/lib/middleware/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await authenticate(request);

    const course = await CourseController.getCourseById(params.id, user.id.toString());

    return NextResponse.json({
      success: true,
      course
    });
  } catch (error: any) {
    console.error('Error fetching course:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch course' },
      { status: error.message === 'Course not found' ? 404 : 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await authenticate(request);

    const courseData = await request.json();
    const course = await CourseController.updateCourse(
      params.id,
      courseData,
      user.id.toString()
    );

    return NextResponse.json({
      success: true,
      course
    });
  } catch (error: any) {
    console.error('Error updating course:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update course' },
      { status: error.message === 'Course not found' ? 404 : 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await authenticate(request);

    const result = await CourseController.deleteCourse(params.id, user.id.toString());

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error deleting course:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete course' },
      { status: error.message === 'Course not found' ? 404 : 500 }
    );
  }
}
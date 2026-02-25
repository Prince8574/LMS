import { NextRequest, NextResponse } from 'next/server';
import { CourseController } from '@/lib/controllers/courseController';
import { authenticate } from '@/lib/middleware/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await authenticate(request);

    const course = await CourseController.duplicateCourse(
      params.id,
      user.id.toString()
    );

    return NextResponse.json({
      success: true,
      course
    }, { status: 201 });
  } catch (error: any) {
    console.error('Error duplicating course:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to duplicate course' },
      { status: error.message === 'Course not found' ? 404 : 500 }
    );
  }
}
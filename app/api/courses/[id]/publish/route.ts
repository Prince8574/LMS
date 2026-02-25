import { NextRequest, NextResponse } from 'next/server';
import { CourseController } from '@/lib/controllers/courseController';
import { authenticate } from '@/lib/middleware/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await authenticate(request);

    const course = await CourseController.publishCourse(
      params.id,
      user.id.toString()
    );

    return NextResponse.json({
      success: true,
      course,
      message: 'Course published successfully'
    });
  } catch (error: any) {
    console.error('Error publishing course:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to publish course' },
      { status: error.message === 'Course not found' ? 404 : 400 }
    );
  }
}
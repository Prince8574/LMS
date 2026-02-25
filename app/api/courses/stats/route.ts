import { NextRequest, NextResponse } from 'next/server';
import { CourseController } from '@/lib/controllers/courseController';
import { authenticate } from '@/lib/middleware/auth';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const user = await authenticate(request);

    const stats = await CourseController.getCourseStats(user.id.toString());

    return NextResponse.json({
      success: true,
      stats
    });
  } catch (error: any) {
    console.error('Error fetching course stats:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch course statistics' },
      { status: error.statusCode || 500 }
    );
  }
}
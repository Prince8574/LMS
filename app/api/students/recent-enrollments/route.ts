import { NextRequest, NextResponse } from 'next/server';
import { DashboardController } from '@/lib/controllers/dashboardController';

// GET /api/students/recent-enrollments
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    
    const recentEnrollments = await DashboardController.getRecentEnrollments(limit);
    
    return NextResponse.json({
      success: true,
      enrollments: recentEnrollments
    });
  } catch (error: any) {
    console.error('Error fetching recent enrollments:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch recent enrollments' },
      { status: 500 }
    );
  }
}

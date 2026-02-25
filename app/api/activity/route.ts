import { NextRequest } from 'next/server';
import { DashboardController } from '@/lib/controllers/dashboardController';
import { ApiResponseHandler } from '@/lib/utils/response';
import { withErrorHandler } from '@/lib/middleware/errorHandler';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

// GET /api/activity
export async function GET(request: NextRequest) {
  return withErrorHandler(async () => {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    
    const activities = await DashboardController.getRecentActivity(limit);
    return ApiResponseHandler.success({ activities });
  });
}

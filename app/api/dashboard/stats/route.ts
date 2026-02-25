import { NextRequest } from 'next/server';
import { DashboardController } from '@/lib/controllers/dashboardController';
import { ApiResponseHandler } from '@/lib/utils/response';
import { withErrorHandler } from '@/lib/middleware/errorHandler';

// GET /api/dashboard/stats
export async function GET(request: NextRequest) {
  return withErrorHandler(async () => {
    const stats = await DashboardController.getStats();
    const recentEnrollments = await DashboardController.getRecentEnrollments(10);
    
    return ApiResponseHandler.success({ 
      stats,
      recentEnrollments 
    });
  });
}

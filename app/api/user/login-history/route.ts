import { NextRequest } from 'next/server';
import { ApiResponseHandler } from '@/lib/utils/response';

export const dynamic = 'force-dynamic';

// GET /api/user/login-history - Get user login history
export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    // TODO: Implement actual login history tracking
    // For now, return mock data
    const loginHistory = [
      {
        id: 1,
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        ip_address: '192.168.1.100',
        device: 'Chrome on Windows',
        location: 'New York, US',
        success: true
      },
      {
        id: 2,
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        ip_address: '192.168.1.100',
        device: 'Safari on iPhone',
        location: 'New York, US',
        success: true
      },
      {
        id: 3,
        timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        ip_address: '192.168.1.100',
        device: 'Chrome on Windows',
        location: 'New York, US',
        success: true
      }
    ];

    return ApiResponseHandler.success(loginHistory);
  } catch (error: any) {
    console.error('Login history fetch error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to fetch login history');
  }
}

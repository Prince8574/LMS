import { NextRequest } from 'next/server';
import { NotificationController } from '@/lib/controllers/notificationController';
import { ApiResponseHandler } from '@/lib/utils/response';

export const dynamic = 'force-dynamic';

// GET /api/user/notifications - Get notification settings
export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    const settings = await NotificationController.getSettings(userId);
    return ApiResponseHandler.success(settings);
  } catch (error: any) {
    console.error('Notification settings fetch error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to fetch notification settings');
  }
}

// PUT /api/user/notifications - Update notification settings
export async function PUT(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    const body = await request.json();

    const updatedSettings = await NotificationController.updateSettings(userId, body);

    return ApiResponseHandler.success(updatedSettings, 'Notification settings updated successfully');
  } catch (error: any) {
    console.error('Notification settings update error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to update notification settings');
  }
}

import { NextRequest } from 'next/server';
import { GeneralController } from '@/lib/controllers/generalController';
import { ApiResponseHandler } from '@/lib/utils/response';

export const dynamic = 'force-dynamic';

// GET /api/user/general - Get general settings
export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    const settings = await GeneralController.getSettings(userId);
    return ApiResponseHandler.success(settings);
  } catch (error: any) {
    console.error('General settings fetch error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to fetch general settings');
  }
}

// PUT /api/user/general - Update general settings
export async function PUT(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    const body = await request.json();

    const updatedSettings = await GeneralController.updateSettings(userId, body);

    return ApiResponseHandler.success(updatedSettings, 'General settings updated successfully');
  } catch (error: any) {
    console.error('General settings update error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to update general settings');
  }
}

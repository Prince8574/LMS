import { NextRequest } from 'next/server';
import { SecurityController } from '@/lib/controllers/securityController';
import { ApiResponseHandler } from '@/lib/utils/response';

export const dynamic = 'force-dynamic';

// GET /api/user/security - Get security settings
export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    const settings = await SecurityController.getSettings(userId);
    return ApiResponseHandler.success(settings);
  } catch (error: any) {
    console.error('Security settings fetch error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to fetch security settings');
  }
}

// PUT /api/user/security - Update security settings
export async function PUT(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    const body = await request.json();

    const updatedSettings = await SecurityController.updateSettings(userId, body);

    return ApiResponseHandler.success(updatedSettings, 'Security settings updated successfully');
  } catch (error: any) {
    console.error('Security settings update error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to update security settings');
  }
}

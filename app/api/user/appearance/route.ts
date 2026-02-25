import { NextRequest } from 'next/server';
import { AppearanceController } from '@/lib/controllers/appearanceController';
import { ApiResponseHandler } from '@/lib/utils/response';

export const dynamic = 'force-dynamic';

// GET /api/user/appearance - Get appearance settings
export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    const settings = await AppearanceController.getSettings(userId);
    return ApiResponseHandler.success(settings);
  } catch (error: any) {
    console.error('Appearance settings fetch error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to fetch appearance settings');
  }
}

// PUT /api/user/appearance - Update appearance settings
export async function PUT(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    const body = await request.json();
    const { brand_color, logo_url, admin_theme, student_theme, custom_css, show_powered_by } = body;

    const updatedSettings = await AppearanceController.updateSettings(userId, {
      brand_color,
      logo_url,
      admin_theme,
      student_theme,
      custom_css,
      show_powered_by,
    });

    return ApiResponseHandler.success(updatedSettings, 'Appearance settings updated successfully');
  } catch (error: any) {
    console.error('Appearance settings update error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to update appearance settings');
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { UserController } from '@/lib/controllers/userController';
import { ApiResponseHandler } from '@/lib/utils/response';

export const dynamic = 'force-dynamic';

// POST /api/user/password - Change user password
export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    const body = await request.json();
    const { currentPassword, newPassword } = body;

    if (!currentPassword || !newPassword) {
      return ApiResponseHandler.badRequest('Current password and new password are required');
    }

    if (newPassword.length < 8) {
      return ApiResponseHandler.badRequest('New password must be at least 8 characters');
    }

    await UserController.changePassword(
      userId,
      currentPassword,
      newPassword
    );

    // Log the activity
    await UserController.logActivity(
      userId,
      'password_change',
      'User changed their password'
    );

    return ApiResponseHandler.success(null, 'Password changed successfully');
  } catch (error: any) {
    console.error('Password change error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to change password');
  }
}

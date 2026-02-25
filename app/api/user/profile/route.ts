import { NextRequest, NextResponse } from 'next/server';
import { UserController } from '@/lib/controllers/userController';
import { ApiResponseHandler } from '@/lib/utils/response';

export const dynamic = 'force-dynamic';

// GET /api/user/profile - Get user profile
export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    const profile = await UserController.getProfile(userId);
    
    if (!profile) {
      return ApiResponseHandler.notFound('User not found');
    }

    return ApiResponseHandler.success(profile);
  } catch (error: any) {
    console.error('Profile fetch error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to fetch profile');
  }
}

// PUT /api/user/profile - Update user profile
export async function PUT(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    const body = await request.json();
    const { name, email, phone, institution, bio } = body;

    const updatedProfile = await UserController.updateProfile(
      userId,
      { name, email, phone, institution, bio }
    );

    // Log the activity
    await UserController.logActivity(
      userId,
      'profile_update',
      'User updated their profile information'
    );

    return ApiResponseHandler.success(updatedProfile, 'Profile updated successfully');
  } catch (error: any) {
    console.error('Profile update error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to update profile');
  }
}

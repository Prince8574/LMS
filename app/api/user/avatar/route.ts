import { NextRequest } from 'next/server';
import { UserController } from '@/lib/controllers/userController';
import { ApiResponseHandler } from '@/lib/utils/response';
import { FileUploadHandler } from '@/lib/utils/fileUpload';
import { join } from 'path';

export const dynamic = 'force-dynamic';

// POST /api/user/avatar - Upload/Update avatar
export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    const formData = await request.formData();
    const file = formData.get('avatar') as File;

    if (!file) {
      return ApiResponseHandler.badRequest('No file provided');
    }

    // Validate file
    const validation = FileUploadHandler.validateFile(file);
    if (!validation.valid) {
      return ApiResponseHandler.badRequest(validation.error || 'Invalid file');
    }

    // Generate unique filename
    const fileName = FileUploadHandler.generateFileName(userId, file.name, 'avatar');
    
    // Save file
    const uploadsDir = join(process.cwd(), 'public', 'uploads', 'avatars');
    await FileUploadHandler.saveFile(file, fileName, uploadsDir);

    // Update user avatar URL in database
    const avatarUrl = `/uploads/avatars/${fileName}`;
    const updatedUser = await UserController.updateAvatar(userId, avatarUrl);

    // Log the activity
    await UserController.logActivity(
      userId,
      'avatar_upload',
      'User uploaded a new profile picture'
    );

    return ApiResponseHandler.success(updatedUser, 'Avatar uploaded successfully');
  } catch (error: any) {
    console.error('Avatar upload error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to upload avatar');
  }
}

// DELETE /api/user/avatar - Remove avatar
export async function DELETE(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    const updatedUser = await UserController.removeAvatar(userId);

    // Log the activity
    await UserController.logActivity(
      userId,
      'avatar_remove',
      'User removed their profile picture'
    );

    return ApiResponseHandler.success(updatedUser, 'Avatar removed successfully');
  } catch (error: any) {
    console.error('Avatar removal error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to remove avatar');
  }
}

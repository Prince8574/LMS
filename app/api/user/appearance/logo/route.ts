import { NextRequest } from 'next/server';
import { AppearanceController } from '@/lib/controllers/appearanceController';
import { ApiResponseHandler } from '@/lib/utils/response';
import { FileUploadHandler } from '@/lib/utils/fileUpload';
import { join } from 'path';

export const dynamic = 'force-dynamic';

// POST /api/user/appearance/logo - Upload logo
export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    const formData = await request.formData();
    const file = formData.get('logo') as File;

    if (!file) {
      return ApiResponseHandler.badRequest('No file provided');
    }

    // Validate file
    const validation = FileUploadHandler.validateFile(file);
    if (!validation.valid) {
      return ApiResponseHandler.badRequest(validation.error || 'Invalid file');
    }

    // Generate unique filename
    const fileName = FileUploadHandler.generateFileName(userId, file.name, 'logo');
    
    // Save file
    const uploadsDir = join(process.cwd(), 'public', 'uploads', 'logos');
    await FileUploadHandler.saveFile(file, fileName, uploadsDir);

    // Update settings with logo URL
    const logoUrl = `/uploads/logos/${fileName}`;
    const updatedSettings = await AppearanceController.updateLogo(userId, logoUrl);

    return ApiResponseHandler.success(updatedSettings, 'Logo uploaded successfully');
  } catch (error: any) {
    console.error('Logo upload error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to upload logo');
  }
}

// DELETE /api/user/appearance/logo - Remove logo
export async function DELETE(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    const updatedSettings = await AppearanceController.removeLogo(userId);

    return ApiResponseHandler.success(updatedSettings, 'Logo removed successfully');
  } catch (error: any) {
    console.error('Logo removal error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to remove logo');
  }
}

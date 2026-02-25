import { NextRequest, NextResponse } from 'next/server';
import ApiResponseHandler from '@/lib/utils/response';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return ApiResponseHandler.badRequest('No file provided');
    }

    // Validate file size (max 100MB)
    const maxSize = 100 * 1024 * 1024;
    if (file.size > maxSize) {
      return ApiResponseHandler.badRequest('File size exceeds 100MB limit');
    }

    // Create upload directory if it doesn't exist
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'media');
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const fileName = `${timestamp}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const filePath = join(uploadDir, fileName);

    // Convert file to buffer and save
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Return file info
    const fileUrl = `/uploads/media/${fileName}`;
    
    return ApiResponseHandler.success({
      fileUrl,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    return ApiResponseHandler.serverError(error.message);
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { mediaController } from '@/lib/controllers/mediaController';
import ApiResponseHandler from '@/lib/utils/response';

export async function GET(request: NextRequest) {
  try {
    const uploadedBy = request.headers.get('x-user-id') || undefined;
    const stats = await mediaController.getMediaStats(uploadedBy);
    return ApiResponseHandler.success({ stats });
  } catch (error: any) {
    return ApiResponseHandler.serverError(error.message);
  }
}

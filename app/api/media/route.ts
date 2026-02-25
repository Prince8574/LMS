import { NextRequest, NextResponse } from 'next/server';
import { mediaController } from '@/lib/controllers/mediaController';
import ApiResponseHandler from '@/lib/utils/response';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const filters = {
      type: searchParams.get('type') || undefined,
      category: searchParams.get('category') || undefined,
      tags: searchParams.get('tags') || undefined,
      search: searchParams.get('search') || undefined,
      courseId: searchParams.get('courseId') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20')
    };

    const result = await mediaController.getAllMedia(filters);

    return ApiResponseHandler.success(result);
  } catch (error: any) {
    console.error('Error fetching media:', error);
    return ApiResponseHandler.serverError(error.message);
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const newMedia = await mediaController.createMedia(data);

    return ApiResponseHandler.created(newMedia);
  } catch (error: any) {
    console.error('Error creating media:', error);
    return ApiResponseHandler.serverError(error.message);
  }
}

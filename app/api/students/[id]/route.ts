import { NextRequest, NextResponse } from 'next/server';
import { StudentController } from '@/lib/controllers/studentController';
import { withErrorHandler } from '@/lib/middleware/errorHandler';
import { ApiResponseHandler } from '@/lib/utils/response';

// GET - Get student details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withErrorHandler(async () => {
    const { id } = await params;
    const student = await StudentController.getById(id);
    return ApiResponseHandler.success({ student });
  });
}

// PUT - Update student (block, suspend, etc.)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withErrorHandler(async () => {
    const { id } = await params;
    const body = await request.json();
    const { action, status, ...otherData } = body;

    const updateData = status ? { status, ...otherData } : otherData;
    const result = await StudentController.update(id, updateData);
    
    return ApiResponseHandler.success(
      result,
      `Student ${action || 'updated'} successfully`
    );
  });
}

// DELETE - Delete student and all related data
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withErrorHandler(async () => {
    const { id } = await params;
    const result = await StudentController.delete(id);
    return ApiResponseHandler.success(
      result,
      'Student and all related data deleted successfully'
    );
  });
}

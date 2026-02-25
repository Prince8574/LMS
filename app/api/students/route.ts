import { NextRequest } from 'next/server';
import { StudentController } from '@/lib/controllers/studentController';
import { ApiResponseHandler } from '@/lib/utils/response';
import { withErrorHandler } from '@/lib/middleware/errorHandler';
import { Validator } from '@/lib/utils/validation';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

// GET /api/students
export async function GET(request: NextRequest) {
  return withErrorHandler(async () => {
    const { searchParams } = new URL(request.url);
    
    const params = {
      status: searchParams.get('status') || undefined,
      syncStatus: searchParams.get('syncStatus') || undefined,
      search: searchParams.get('search') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '10'),
    };

    const result = await StudentController.getAll(params);
    return ApiResponseHandler.success(result);
  });
}

// POST /api/students
export async function POST(request: NextRequest) {
  return withErrorHandler(async () => {
    const body = await request.json();
    const { name, email, phone, grade, parentName, parentEmail, parentPhone } = body;

    // Validate required fields
    if (!name || !email) {
      return ApiResponseHandler.badRequest('Name and email are required');
    }

    // Import models
    const User = (await import('@/lib/models/User')).default;
    const Student = (await import('@/lib/models/Student')).default;
    const connectDB = (await import('@/lib/db/mongodb')).default;
    
    await connectDB();

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return ApiResponseHandler.badRequest('A user with this email already exists');
    }

    // Generate random password for student
    const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: randomPassword,
      phone: phone || null,
      role: 'student',
      is_active: true
    });

    // Generate initials
    const initials = name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
    
    // Generate random color
    const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#6366f1'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    // Create student
    const student = await Student.create({
      user_id: user._id,
      initials,
      color: randomColor,
      device: 'Unknown',
      status: 'active',
      courses_enrolled: 0,
      avg_progress: 0
    });

    return ApiResponseHandler.created({
      id: student._id.toString(),
      user_id: user._id.toString(),
      name: user.name,
      email: user.email,
      initials,
      color: randomColor,
      temporaryPassword: randomPassword
    }, 'Student created successfully');
  });
}

// PUT /api/students
export async function PUT(request: NextRequest) {
  return withErrorHandler(async () => {
    const body = await request.json();
    const { id, ...data } = body;

    if (!id) {
      return ApiResponseHandler.badRequest('Student ID is required');
    }

    const student = await StudentController.update(id, data);
    return ApiResponseHandler.success(student, 'Student updated successfully');
  });
}

// DELETE /api/students
export async function DELETE(request: NextRequest) {
  return withErrorHandler(async () => {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return ApiResponseHandler.badRequest('Student ID is required');
    }

    const result = await StudentController.delete(id);
    return ApiResponseHandler.success(result);
  });
}

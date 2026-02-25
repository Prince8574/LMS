import { NextRequest } from 'next/server';
import { AuthController } from '@/lib/controllers/authController';
import { ApiResponseHandler } from '@/lib/utils/response';
import { withErrorHandler } from '@/lib/middleware/errorHandler';
import { Validator } from '@/lib/utils/validation';

// POST /api/auth/register
export async function POST(request: NextRequest) {
  return withErrorHandler(async () => {
    const body = await request.json();

    // Validate input
    const validation = Validator.validateObject(body, {
      name: { required: true, minLength: 2 },
      email: { required: true, email: true },
      password: { required: true, minLength: 6 },
      role: { oneOf: ['student', 'instructor', 'admin'] },
    });

    if (!validation.isValid) {
      return ApiResponseHandler.badRequest(
        Object.values(validation.errors).join(', ')
      );
    }

    const user = await AuthController.register({
      name: body.name,
      email: body.email,
      password: body.password,
      role: body.role || 'student',
    });
    
    return ApiResponseHandler.created(
      { user },
      'Registration successful'
    );
  });
}

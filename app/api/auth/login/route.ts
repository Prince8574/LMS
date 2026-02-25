import { NextRequest } from 'next/server';
import { AuthController } from '@/lib/controllers/authController';
import { ApiResponseHandler } from '@/lib/utils/response';
import { withErrorHandler } from '@/lib/middleware/errorHandler';
import { Validator } from '@/lib/utils/validation';

// POST /api/auth/login
export async function POST(request: NextRequest) {
  return withErrorHandler(async () => {
    const body = await request.json();

    // Validate input
    const validation = Validator.validateObject(body, {
      email: { required: true, email: true },
      password: { required: true, minLength: 6 },
    });

    if (!validation.isValid) {
      return ApiResponseHandler.badRequest(
        Object.values(validation.errors).join(', ')
      );
    }

    const user = await AuthController.login(body.email, body.password);
    
    return ApiResponseHandler.success(
      { user },
      'Login successful'
    );
  });
}

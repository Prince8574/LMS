// Authentication Middleware
import { NextRequest } from 'next/server';
import { AppError } from './errorHandler';

export interface AuthUser {
  id: number;
  email: string;
  role: string;
}

export async function authenticate(request: NextRequest): Promise<AuthUser> {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader) {
    throw new AppError('No authorization header', 401);
  }

  const token = authHeader.replace('Bearer ', '');
  
  if (!token) {
    throw new AppError('No token provided', 401);
  }

  // TODO: Implement JWT verification
  // For now, return mock user
  return {
    id: 1,
    email: 'admin@learnsync.com',
    role: 'admin',
  };
}

export function requireRole(user: AuthUser, allowedRoles: string[]): void {
  if (!allowedRoles.includes(user.role)) {
    throw new AppError('Insufficient permissions', 403);
  }
}

export default { authenticate, requireRole };

// Authentication Controller for MongoDB
import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import Student from '@/lib/models/Student';
import { AppError } from '@/lib/middleware/errorHandler';

export class AuthController {
  // Login
  static async login(email: string, password: string) {
    await connectDB();

    // Get user from database
    const user = await User.findOne({ email: email.toLowerCase(), is_active: true });

    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    // Update last login
    user.last_login = new Date();
    await user.save();

    // Return user data (without password)
    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      avatar_url: user.avatar_url,
      token: `mock-jwt-${user._id}-${Date.now()}`, // TODO: Implement real JWT
    };
  }

  // Register
  static async register(data: {
    name: string;
    email: string;
    password: string;
    role?: string;
  }) {
    await connectDB();

    // Check if user already exists
    const existingUser = await User.findOne({ email: data.email.toLowerCase() });

    if (existingUser) {
      throw new AppError('Email already registered', 409);
    }

    // Create user
    const user = await User.create({
      email: data.email.toLowerCase(),
      password: data.password, // Will be hashed by pre-save hook
      name: data.name,
      role: data.role || 'student',
      is_active: true,
    });

    // If role is student, create corresponding record
    if (user.role === 'student') {
      const initials = data.name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2);

      await Student.create({
        user_id: user._id,
        initials: initials,
        color: '#2563eb',
      });
    }

    // Return user data
    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      avatar_url: user.avatar_url,
      token: `mock-jwt-${user._id}-${Date.now()}`, // TODO: Implement real JWT
    };
  }

  // Get current user
  static async getCurrentUser(userId: string) {
    await connectDB();

    const user = await User.findById(userId).select('-password');

    if (!user || !user.is_active) {
      throw new AppError('User not found', 404);
    }

    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      avatar_url: user.avatar_url,
    };
  }
}

export default AuthController;

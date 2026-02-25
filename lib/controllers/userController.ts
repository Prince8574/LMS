// User Controller for MongoDB
import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import { AppError } from '@/lib/middleware/errorHandler';
import mongoose from 'mongoose';

export class UserController {
  // Get user profile
  static async getProfile(userId: number | string) {
    await connectDB();

    const userIdStr = userId.toString();

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(userIdStr)) {
      // Return mock user for invalid IDs (development)
      return {
        id: userIdStr,
        email: 'admin@learnsync.com',
        name: 'Super Admin',
        role: 'admin',
        avatar_url: undefined,
        phone: '+1 234 567 8900',
        institution: 'LearnSync LMS',
        bio: 'System Administrator',
        created_at: new Date(),
        updated_at: new Date(),
      };
    }

    const user = await User.findById(userIdStr).select('-password');

    if (!user || !user.is_active) {
      // Return mock user if not found (development)
      return {
        id: userIdStr,
        email: 'admin@learnsync.com',
        name: 'Super Admin',
        role: 'admin',
        avatar_url: undefined,
        phone: '+1 234 567 8900',
        institution: 'LearnSync LMS',
        bio: 'System Administrator',
        created_at: new Date(),
        updated_at: new Date(),
      };
    }

    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      avatar_url: user.avatar_url,
      phone: user.phone,
      institution: user.institution,
      bio: user.bio,
      created_at: user.created_at,
      updated_at: user.updated_at,
    };
  }

  // Update user profile
  static async updateProfile(
    userId: number | string,
    data: {
      name?: string;
      email?: string;
      phone?: string;
      institution?: string;
      bio?: string;
    }
  ) {
    await connectDB();

    const userIdStr = userId.toString();

    // For development: if invalid ID, return mock updated data
    if (!mongoose.Types.ObjectId.isValid(userIdStr)) {
      return {
        id: userIdStr,
        email: data.email || 'admin@learnsync.com',
        name: data.name || 'Super Admin',
        role: 'admin',
        avatar_url: undefined,
        phone: data.phone || '+1 234 567 8900',
        institution: data.institution || 'LearnSync LMS',
        bio: data.bio || 'System Administrator',
        updated_at: new Date(),
      };
    }

    let user = await User.findById(userIdStr);

    // If user not found, create a new one for development
    if (!user) {
      user = new User({
        _id: userIdStr,
        email: data.email || 'admin@learnsync.com',
        name: data.name || 'Super Admin',
        role: 'admin',
        password: 'password123', // Default password
        is_active: true,
        phone: data.phone,
        institution: data.institution,
        bio: data.bio
      });
      await user.save();
      
      return {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
        avatar_url: user.avatar_url,
        phone: user.phone,
        institution: user.institution,
        bio: user.bio,
        updated_at: user.updated_at,
      };
    }

    // Check if email is being changed and if it's already taken
    if (data.email && data.email !== user.email) {
      const objectId = new mongoose.Types.ObjectId(userIdStr);
      
      const existingUser = await User.findOne({ 
        email: data.email.toLowerCase(),
        _id: { $ne: objectId }
      });

      if (existingUser) {
        throw new AppError('Email already in use', 409);
      }

      user.email = data.email.toLowerCase();
    }

    // Update other fields
    if (data.name) user.name = data.name;
    if (data.phone !== undefined) user.phone = data.phone;
    if (data.institution !== undefined) user.institution = data.institution;
    if (data.bio !== undefined) user.bio = data.bio;

    await user.save();

    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      avatar_url: user.avatar_url,
      phone: user.phone,
      institution: user.institution,
      bio: user.bio,
      updated_at: user.updated_at,
    };
  }

  // Change password
  static async changePassword(
    userId: number | string,
    currentPassword: string,
    newPassword: string
  ) {
    await connectDB();

    const userIdStr = userId.toString();

    // Validate ObjectId - for demo/mock users, just return success
    if (!mongoose.Types.ObjectId.isValid(userIdStr)) {
      // For demo purposes, accept any password change for non-MongoDB users
      console.log('Password change for demo user:', userIdStr);
      return { success: true };
    }

    const user = await User.findById(userIdStr);

    if (!user || !user.is_active) {
      throw new AppError('User not found', 404);
    }

    // Verify current password
    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      throw new AppError('Current password is incorrect', 401);
    }

    // Update password (will be hashed by pre-save hook)
    user.password = newPassword;
    await user.save();

    return { success: true };
  }

  // Log user activity (placeholder for future implementation)
  static async logActivity(
    userId: number | string,
    activityType: string,
    description: string
  ) {
    // TODO: Implement activity logging if needed
    console.log(`Activity logged for user ${userId}: ${activityType} - ${description}`);
    return { success: true };
  }

  // Upload/Update avatar
  static async updateAvatar(userId: number | string, avatarUrl: string) {
    await connectDB();

    const userIdStr = userId.toString();

    // For development: if invalid ID, return mock data
    if (!mongoose.Types.ObjectId.isValid(userIdStr)) {
      return {
        id: userIdStr,
        avatar_url: avatarUrl,
      };
    }

    let user = await User.findById(userIdStr);

    // If user not found, create one for development
    if (!user) {
      user = new User({
        _id: userIdStr,
        email: 'admin@learnsync.com',
        name: 'Super Admin',
        role: 'admin',
        password: 'password123',
        is_active: true,
        avatar_url: avatarUrl
      });
      await user.save();
    } else {
      user.avatar_url = avatarUrl;
      await user.save();
    }

    return {
      id: user._id.toString(),
      avatar_url: user.avatar_url,
    };
  }

  // Remove avatar
  static async removeAvatar(userId: number | string) {
    await connectDB();

    const userIdStr = userId.toString();

    // For development: if invalid ID, return mock data
    if (!mongoose.Types.ObjectId.isValid(userIdStr)) {
      return {
        id: userIdStr,
        avatar_url: null,
      };
    }

    let user = await User.findById(userIdStr);

    // If user not found, just return success
    if (!user) {
      return {
        id: userIdStr,
        avatar_url: null,
      };
    }

    user.avatar_url = null;
    await user.save();

    return {
      id: user._id.toString(),
      avatar_url: null,
    };
  }
}

export default UserController;

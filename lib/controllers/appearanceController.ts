// Appearance Controller for MongoDB
import connectDB from '@/lib/db/mongodb';
import AppearanceSettings from '@/lib/models/AppearanceSettings';
import { AppError } from '@/lib/middleware/errorHandler';
import mongoose from 'mongoose';

export class AppearanceController {
  // Get appearance settings
  static async getSettings(userId: string) {
    await connectDB();

    // Validate ObjectId - return mock data for invalid IDs
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return {
        id: 'mock-appearance-id',
        user_id: userId,
        brand_color: '#3b82f6',
        logo_url: undefined,
        admin_theme: 'light' as 'light' | 'dark' | 'auto',
        student_theme: 'dark' as 'light' | 'dark' | 'auto',
        custom_css: undefined,
        show_powered_by: true,
        updated_at: new Date(),
      };
    }

    let settings = await AppearanceSettings.findOne({ user_id: userId });

    // Create default settings if none exist
    if (!settings) {
      settings = await AppearanceSettings.create({
        user_id: userId,
        brand_color: '#3b82f6',
        admin_theme: 'light',
        student_theme: 'dark',
        show_powered_by: true,
      });
    }

    return {
      id: settings._id.toString(),
      user_id: settings.user_id.toString(),
      brand_color: settings.brand_color,
      logo_url: settings.logo_url,
      admin_theme: settings.admin_theme,
      student_theme: settings.student_theme,
      custom_css: settings.custom_css,
      show_powered_by: settings.show_powered_by,
      updated_at: settings.updated_at,
    };
  }

  // Update appearance settings
  static async updateSettings(
    userId: string,
    data: {
      brand_color?: string;
      logo_url?: string;
      admin_theme?: 'light' | 'dark' | 'auto';
      student_theme?: 'light' | 'dark' | 'auto';
      custom_css?: string;
      show_powered_by?: boolean;
    }
  ) {
    await connectDB();

    // Validate ObjectId - for demo/mock users, return mock data
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      console.log('Appearance settings update for demo user:', userId);
      return {
        id: 'mock-appearance-id',
        user_id: userId,
        brand_color: data.brand_color || '#3b82f6',
        logo_url: data.logo_url,
        admin_theme: data.admin_theme || 'light' as 'light' | 'dark' | 'auto',
        student_theme: data.student_theme || 'dark' as 'light' | 'dark' | 'auto',
        custom_css: data.custom_css,
        show_powered_by: data.show_powered_by !== undefined ? data.show_powered_by : true,
        updated_at: new Date(),
      };
    }

    // Validate brand color format
    if (data.brand_color && !/^#[0-9A-Fa-f]{6}$/.test(data.brand_color)) {
      throw new AppError('Invalid brand color format. Use hex format like #3b82f6', 400);
    }

    let settings = await AppearanceSettings.findOne({ user_id: userId });

    if (!settings) {
      // Create new settings
      settings = await AppearanceSettings.create({
        user_id: userId,
        ...data,
      });
    } else {
      // Update existing settings
      if (data.brand_color !== undefined) settings.brand_color = data.brand_color;
      if (data.logo_url !== undefined) settings.logo_url = data.logo_url;
      if (data.admin_theme !== undefined) settings.admin_theme = data.admin_theme;
      if (data.student_theme !== undefined) settings.student_theme = data.student_theme;
      if (data.custom_css !== undefined) settings.custom_css = data.custom_css;
      if (data.show_powered_by !== undefined) settings.show_powered_by = data.show_powered_by;

      await settings.save();
    }

    return {
      id: settings._id.toString(),
      user_id: settings.user_id.toString(),
      brand_color: settings.brand_color,
      logo_url: settings.logo_url,
      admin_theme: settings.admin_theme,
      student_theme: settings.student_theme,
      custom_css: settings.custom_css,
      show_powered_by: settings.show_powered_by,
      updated_at: settings.updated_at,
    };
  }

  // Upload logo
  static async updateLogo(userId: string, logoUrl: string) {
    await connectDB();

    // Validate ObjectId - for demo/mock users, return mock data
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      console.log('Logo upload for demo user:', userId);
      return {
        id: 'mock-appearance-id',
        logo_url: logoUrl,
      };
    }

    let settings = await AppearanceSettings.findOne({ user_id: userId });

    if (!settings) {
      settings = await AppearanceSettings.create({
        user_id: userId,
        logo_url: logoUrl,
      });
    } else {
      settings.logo_url = logoUrl;
      await settings.save();
    }

    return {
      id: settings._id.toString(),
      logo_url: settings.logo_url,
    };
  }

  // Remove logo
  static async removeLogo(userId: string) {
    await connectDB();

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new AppError('Invalid user ID', 400);
    }

    const settings = await AppearanceSettings.findOne({ user_id: userId });

    if (!settings) {
      throw new AppError('Settings not found', 404);
    }

    settings.logo_url = null;
    await settings.save();

    return {
      id: settings._id.toString(),
      logo_url: null,
    };
  }
}

export default AppearanceController;

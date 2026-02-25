// General Settings Controller for MongoDB
import connectDB from '@/lib/db/mongodb';
import GeneralSettings from '@/lib/models/GeneralSettings';
import { AppError } from '@/lib/middleware/errorHandler';
import mongoose from 'mongoose';

export class GeneralController {
  // Get general settings
  static async getSettings(userId: string) {
    await connectDB();

    // Validate ObjectId - return mock data for invalid IDs
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return {
        id: 'mock-general-id',
        user_id: userId,
        platform_language: 'en-US',
        timezone: 'UTC +5:30 (IST)',
        date_format: 'DD/MM/YYYY' as 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD',
        student_self_registration: false,
        guest_access: true,
        maintenance_mode: false,
        updated_at: new Date(),
      };
    }

    let settings = await GeneralSettings.findOne({ user_id: userId });

    // Create default settings if none exist
    if (!settings) {
      settings = await GeneralSettings.create({
        user_id: userId,
        // Defaults are set in the model
      });
    }

    return {
      id: settings._id.toString(),
      user_id: settings.user_id.toString(),
      platform_language: settings.platform_language,
      timezone: settings.timezone,
      date_format: settings.date_format,
      student_self_registration: settings.student_self_registration,
      guest_access: settings.guest_access,
      maintenance_mode: settings.maintenance_mode,
      updated_at: settings.updated_at,
    };
  }

  // Update general settings
  static async updateSettings(userId: string, data: Partial<IGeneralSettings>) {
    await connectDB();

    // Validate ObjectId - for demo/mock users, return mock data
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      console.log('General settings update for demo user:', userId);
      return {
        id: 'mock-general-id',
        user_id: userId,
        platform_language: data.platform_language || 'en-US',
        timezone: data.timezone || 'UTC +5:30 (IST)',
        date_format: data.date_format || 'DD/MM/YYYY' as 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD',
        student_self_registration: data.student_self_registration ?? false,
        guest_access: data.guest_access ?? true,
        maintenance_mode: data.maintenance_mode ?? false,
        updated_at: new Date(),
      };
    }

    let settings = await GeneralSettings.findOne({ user_id: userId });

    if (!settings) {
      // Create new settings
      settings = await GeneralSettings.create({
        user_id: userId,
        ...data,
      });
    } else {
      // Update existing settings
      Object.keys(data).forEach((key) => {
        if (data[key as keyof typeof data] !== undefined) {
          (settings as any)[key] = data[key as keyof typeof data];
        }
      });

      await settings.save();
    }

    return {
      id: settings._id.toString(),
      user_id: settings.user_id.toString(),
      platform_language: settings.platform_language,
      timezone: settings.timezone,
      date_format: settings.date_format,
      student_self_registration: settings.student_self_registration,
      guest_access: settings.guest_access,
      maintenance_mode: settings.maintenance_mode,
      updated_at: settings.updated_at,
    };
  }
}

export default GeneralController;

// Import the interface for type checking
import { IGeneralSettings } from '@/lib/models/GeneralSettings';

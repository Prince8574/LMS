// Notification Controller for MongoDB
import connectDB from '@/lib/db/mongodb';
import NotificationSettings from '@/lib/models/NotificationSettings';
import { AppError } from '@/lib/middleware/errorHandler';
import mongoose from 'mongoose';

export class NotificationController {
  // Get notification settings
  static async getSettings(userId: string) {
    await connectDB();

    // Validate ObjectId - return mock data for invalid IDs
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return {
        id: 'mock-notification-id',
        user_id: userId,
        at_risk_email: true,
        at_risk_push: true,
        at_risk_sms: false,
        sync_failure_email: true,
        sync_failure_push: false,
        sync_failure_sms: false,
        course_completion_email: true,
        course_completion_push: false,
        course_completion_sms: false,
        system_error_email: true,
        system_error_push: true,
        system_error_sms: true,
        weekly_report_email: true,
        weekly_report_push: false,
        weekly_report_sms: false,
        new_enrollment_email: false,
        new_enrollment_push: false,
        new_enrollment_sms: false,
        updated_at: new Date(),
      };
    }

    let settings = await NotificationSettings.findOne({ user_id: userId });

    // Create default settings if none exist
    if (!settings) {
      settings = await NotificationSettings.create({
        user_id: userId,
        // Defaults are set in the model
      });
    }

    return {
      id: settings._id.toString(),
      user_id: settings.user_id.toString(),
      at_risk_email: settings.at_risk_email,
      at_risk_push: settings.at_risk_push,
      at_risk_sms: settings.at_risk_sms,
      sync_failure_email: settings.sync_failure_email,
      sync_failure_push: settings.sync_failure_push,
      sync_failure_sms: settings.sync_failure_sms,
      course_completion_email: settings.course_completion_email,
      course_completion_push: settings.course_completion_push,
      course_completion_sms: settings.course_completion_sms,
      system_error_email: settings.system_error_email,
      system_error_push: settings.system_error_push,
      system_error_sms: settings.system_error_sms,
      weekly_report_email: settings.weekly_report_email,
      weekly_report_push: settings.weekly_report_push,
      weekly_report_sms: settings.weekly_report_sms,
      new_enrollment_email: settings.new_enrollment_email,
      new_enrollment_push: settings.new_enrollment_push,
      new_enrollment_sms: settings.new_enrollment_sms,
      updated_at: settings.updated_at,
    };
  }

  // Update notification settings
  static async updateSettings(userId: string, data: Partial<INotificationSettings>) {
    await connectDB();

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new AppError('Invalid user ID', 400);
    }

    let settings = await NotificationSettings.findOne({ user_id: userId });

    if (!settings) {
      // Create new settings
      settings = await NotificationSettings.create({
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
      at_risk_email: settings.at_risk_email,
      at_risk_push: settings.at_risk_push,
      at_risk_sms: settings.at_risk_sms,
      sync_failure_email: settings.sync_failure_email,
      sync_failure_push: settings.sync_failure_push,
      sync_failure_sms: settings.sync_failure_sms,
      course_completion_email: settings.course_completion_email,
      course_completion_push: settings.course_completion_push,
      course_completion_sms: settings.course_completion_sms,
      system_error_email: settings.system_error_email,
      system_error_push: settings.system_error_push,
      system_error_sms: settings.system_error_sms,
      weekly_report_email: settings.weekly_report_email,
      weekly_report_push: settings.weekly_report_push,
      weekly_report_sms: settings.weekly_report_sms,
      new_enrollment_email: settings.new_enrollment_email,
      new_enrollment_push: settings.new_enrollment_push,
      new_enrollment_sms: settings.new_enrollment_sms,
      updated_at: settings.updated_at,
    };
  }
}

export default NotificationController;

// Import the interface for type checking
import { INotificationSettings } from '@/lib/models/NotificationSettings';

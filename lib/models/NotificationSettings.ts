// Notification Settings Model for MongoDB
import mongoose, { Schema, Document, Model } from 'mongoose';

export interface INotificationSettings extends Document {
  _id: mongoose.Types.ObjectId;
  user_id: mongoose.Types.ObjectId;
  
  // At-Risk Student Alerts
  at_risk_email: boolean;
  at_risk_push: boolean;
  at_risk_sms: boolean;
  
  // Sync Failures
  sync_failure_email: boolean;
  sync_failure_push: boolean;
  sync_failure_sms: boolean;
  
  // Course Completions
  course_completion_email: boolean;
  course_completion_push: boolean;
  course_completion_sms: boolean;
  
  // System Errors
  system_error_email: boolean;
  system_error_push: boolean;
  system_error_sms: boolean;
  
  // Weekly Reports
  weekly_report_email: boolean;
  weekly_report_push: boolean;
  weekly_report_sms: boolean;
  
  // New Enrollments
  new_enrollment_email: boolean;
  new_enrollment_push: boolean;
  new_enrollment_sms: boolean;
  
  created_at: Date;
  updated_at: Date;
}

const NotificationSettingsSchema = new Schema<INotificationSettings>(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    
    // At-Risk Student Alerts
    at_risk_email: { type: Boolean, default: true },
    at_risk_push: { type: Boolean, default: true },
    at_risk_sms: { type: Boolean, default: false },
    
    // Sync Failures
    sync_failure_email: { type: Boolean, default: true },
    sync_failure_push: { type: Boolean, default: false },
    sync_failure_sms: { type: Boolean, default: false },
    
    // Course Completions
    course_completion_email: { type: Boolean, default: true },
    course_completion_push: { type: Boolean, default: false },
    course_completion_sms: { type: Boolean, default: false },
    
    // System Errors
    system_error_email: { type: Boolean, default: true },
    system_error_push: { type: Boolean, default: true },
    system_error_sms: { type: Boolean, default: true },
    
    // Weekly Reports
    weekly_report_email: { type: Boolean, default: true },
    weekly_report_push: { type: Boolean, default: false },
    weekly_report_sms: { type: Boolean, default: false },
    
    // New Enrollments
    new_enrollment_email: { type: Boolean, default: false },
    new_enrollment_push: { type: Boolean, default: false },
    new_enrollment_sms: { type: Boolean, default: false },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

const NotificationSettings: Model<INotificationSettings> =
  mongoose.models.NotificationSettings ||
  mongoose.model<INotificationSettings>('NotificationSettings', NotificationSettingsSchema);

export default NotificationSettings;

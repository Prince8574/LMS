// Appearance Settings Model for MongoDB
import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAppearanceSettings extends Document {
  _id: mongoose.Types.ObjectId;
  user_id: mongoose.Types.ObjectId;
  brand_color: string;
  logo_url?: string;
  admin_theme: 'light' | 'dark' | 'auto';
  student_theme: 'light' | 'dark' | 'auto';
  custom_css?: string;
  show_powered_by: boolean;
  created_at: Date;
  updated_at: Date;
}

const AppearanceSettingsSchema = new Schema<IAppearanceSettings>(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    brand_color: {
      type: String,
      default: '#3b82f6',
      match: /^#[0-9A-Fa-f]{6}$/,
    },
    logo_url: {
      type: String,
      default: null,
    },
    admin_theme: {
      type: String,
      enum: ['light', 'dark', 'auto'],
      default: 'light',
    },
    student_theme: {
      type: String,
      enum: ['light', 'dark', 'auto'],
      default: 'dark',
    },
    custom_css: {
      type: String,
      default: null,
      maxlength: 10000,
    },
    show_powered_by: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

const AppearanceSettings: Model<IAppearanceSettings> =
  mongoose.models.AppearanceSettings ||
  mongoose.model<IAppearanceSettings>('AppearanceSettings', AppearanceSettingsSchema);

export default AppearanceSettings;

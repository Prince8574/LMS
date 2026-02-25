// General Settings Model for MongoDB
import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IGeneralSettings extends Document {
  _id: mongoose.Types.ObjectId;
  user_id: mongoose.Types.ObjectId;
  
  // Platform Configuration
  platform_language: string;
  timezone: string;
  date_format: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
  
  // Access Control
  student_self_registration: boolean;
  guest_access: boolean;
  maintenance_mode: boolean;
  
  created_at: Date;
  updated_at: Date;
}

const GeneralSettingsSchema = new Schema<IGeneralSettings>(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    
    platform_language: {
      type: String,
      default: 'en-US',
    },
    
    timezone: {
      type: String,
      default: 'UTC +5:30 (IST)',
    },
    
    date_format: {
      type: String,
      enum: ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'],
      default: 'DD/MM/YYYY',
    },
    
    student_self_registration: {
      type: Boolean,
      default: false,
    },
    
    guest_access: {
      type: Boolean,
      default: true,
    },
    
    maintenance_mode: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

const GeneralSettings: Model<IGeneralSettings> =
  mongoose.models.GeneralSettings ||
  mongoose.model<IGeneralSettings>('GeneralSettings', GeneralSettingsSchema);

export default GeneralSettings;

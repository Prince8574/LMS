// Security Settings Model for MongoDB
import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISecuritySettings extends Document {
  _id: mongoose.Types.ObjectId;
  user_id: mongoose.Types.ObjectId;
  
  // Two-Factor Authentication
  two_factor_enabled: boolean;
  
  // Single Sign-On
  sso_provider: 'disabled' | 'google' | 'microsoft' | 'saml';
  
  // Session Management
  session_timeout: '4h' | '8h' | '24h' | 'never';
  
  // Trusted Devices
  trusted_devices: Array<{
    device_id: string;
    device_name: string;
    last_used: Date;
    added_at: Date;
  }>;
  
  created_at: Date;
  updated_at: Date;
}

const SecuritySettingsSchema = new Schema<ISecuritySettings>(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    
    two_factor_enabled: {
      type: Boolean,
      default: true,
    },
    
    sso_provider: {
      type: String,
      enum: ['disabled', 'google', 'microsoft', 'saml'],
      default: 'disabled',
    },
    
    session_timeout: {
      type: String,
      enum: ['4h', '8h', '24h', 'never'],
      default: '8h',
    },
    
    trusted_devices: {
      type: [{
        device_id: { type: String, required: true },
        device_name: { type: String, required: true },
        last_used: { type: Date, default: Date.now },
        added_at: { type: Date, default: Date.now },
      }],
      default: [],
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

const SecuritySettings: Model<ISecuritySettings> =
  mongoose.models.SecuritySettings ||
  mongoose.model<ISecuritySettings>('SecuritySettings', SecuritySettingsSchema);

export default SecuritySettings;

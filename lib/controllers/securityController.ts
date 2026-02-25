// Security Settings Controller for MongoDB
import connectDB from '@/lib/db/mongodb';
import SecuritySettings from '@/lib/models/SecuritySettings';
import { AppError } from '@/lib/middleware/errorHandler';
import mongoose from 'mongoose';

export class SecurityController {
  // Get security settings
  static async getSettings(userId: string) {
    await connectDB();

    // Validate ObjectId - return mock data for invalid IDs
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return {
        id: 'mock-security-id',
        user_id: userId,
        two_factor_enabled: true,
        sso_provider: 'disabled' as 'disabled' | 'google' | 'microsoft' | 'saml',
        session_timeout: '8h' as '4h' | '8h' | '24h' | 'never',
        trusted_devices: [],
        updated_at: new Date(),
      };
    }

    let settings = await SecuritySettings.findOne({ user_id: userId });

    // Create default settings if none exist
    if (!settings) {
      settings = await SecuritySettings.create({
        user_id: userId,
        // Defaults are set in the model
      });
    }

    return {
      id: settings._id.toString(),
      user_id: settings.user_id.toString(),
      two_factor_enabled: settings.two_factor_enabled,
      sso_provider: settings.sso_provider,
      session_timeout: settings.session_timeout,
      trusted_devices: settings.trusted_devices.map(device => ({
        device_id: device.device_id,
        device_name: device.device_name,
        last_used: device.last_used,
        added_at: device.added_at,
      })),
      updated_at: settings.updated_at,
    };
  }

  // Update security settings
  static async updateSettings(userId: string, data: Partial<ISecuritySettings>) {
    await connectDB();

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new AppError('Invalid user ID', 400);
    }

    let settings = await SecuritySettings.findOne({ user_id: userId });

    if (!settings) {
      // Create new settings
      settings = await SecuritySettings.create({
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
      two_factor_enabled: settings.two_factor_enabled,
      sso_provider: settings.sso_provider,
      session_timeout: settings.session_timeout,
      trusted_devices: settings.trusted_devices.map(device => ({
        device_id: device.device_id,
        device_name: device.device_name,
        last_used: device.last_used,
        added_at: device.added_at,
      })),
      updated_at: settings.updated_at,
    };
  }

  // Add trusted device
  static async addTrustedDevice(userId: string, deviceData: { device_id: string; device_name: string }) {
    await connectDB();

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new AppError('Invalid user ID', 400);
    }

    let settings = await SecuritySettings.findOne({ user_id: userId });

    if (!settings) {
      settings = await SecuritySettings.create({
        user_id: userId,
        trusted_devices: [{
          device_id: deviceData.device_id,
          device_name: deviceData.device_name,
          last_used: new Date(),
          added_at: new Date(),
        }],
      });
    } else {
      settings.trusted_devices.push({
        device_id: deviceData.device_id,
        device_name: deviceData.device_name,
        last_used: new Date(),
        added_at: new Date(),
      } as any);
      await settings.save();
    }

    return {
      id: settings._id.toString(),
      trusted_devices: settings.trusted_devices,
    };
  }

  // Remove trusted device
  static async removeTrustedDevice(userId: string, deviceId: string) {
    await connectDB();

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new AppError('Invalid user ID', 400);
    }

    const settings = await SecuritySettings.findOne({ user_id: userId });

    if (!settings) {
      throw new AppError('Security settings not found', 404);
    }

    settings.trusted_devices = settings.trusted_devices.filter(
      device => device.device_id !== deviceId
    ) as any;

    await settings.save();

    return {
      id: settings._id.toString(),
      trusted_devices: settings.trusted_devices,
    };
  }
}

export default SecurityController;

// Import the interface for type checking
import { ISecuritySettings } from '@/lib/models/SecuritySettings';

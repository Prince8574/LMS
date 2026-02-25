// File upload utilities
import { writeFile, mkdir, unlink } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export interface UploadConfig {
  maxSize?: number; // in bytes
  allowedTypes?: string[];
  uploadDir?: string;
}

export class FileUploadHandler {
  private static readonly DEFAULT_MAX_SIZE = 5 * 1024 * 1024; // 5MB
  private static readonly DEFAULT_ALLOWED_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp'
  ];

  /**
   * Validate uploaded file
   */
  static validateFile(file: File, config?: UploadConfig): { valid: boolean; error?: string } {
    const maxSize = config?.maxSize || this.DEFAULT_MAX_SIZE;
    const allowedTypes = config?.allowedTypes || this.DEFAULT_ALLOWED_TYPES;

    // Check file type
    if (!allowedTypes.includes(file.type)) {
      return {
        valid: false,
        error: `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`
      };
    }

    // Check file size
    if (file.size > maxSize) {
      const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(2);
      return {
        valid: false,
        error: `File size too large. Maximum size is ${maxSizeMB}MB`
      };
    }

    return { valid: true };
  }

  /**
   * Save uploaded file to disk
   */
  static async saveFile(
    file: File,
    fileName: string,
    uploadDir: string
  ): Promise<string> {
    // Create directory if it doesn't exist
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Save file
    const filePath = join(uploadDir, fileName);
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    return filePath;
  }

  /**
   * Delete file from disk
   */
  static async deleteFile(filePath: string): Promise<void> {
    try {
      if (existsSync(filePath)) {
        await unlink(filePath);
      }
    } catch (error) {
      console.error('Error deleting file:', error);
      // Don't throw error, just log it
    }
  }

  /**
   * Generate unique filename
   */
  static generateFileName(userId: string | number, originalName: string, prefix: string = 'file'): string {
    const timestamp = Date.now();
    const fileExtension = originalName.split('.').pop();
    return `${prefix}-${userId}-${timestamp}.${fileExtension}`;
  }

  /**
   * Get file extension from filename
   */
  static getFileExtension(filename: string): string {
    return filename.split('.').pop() || '';
  }

  /**
   * Get MIME type from file extension
   */
  static getMimeType(extension: string): string {
    const mimeTypes: Record<string, string> = {
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif',
      'webp': 'image/webp',
      'svg': 'image/svg+xml'
    };
    return mimeTypes[extension.toLowerCase()] || 'application/octet-stream';
  }
}

export default FileUploadHandler;

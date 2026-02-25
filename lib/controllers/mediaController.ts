import Media from '../models/Media';
import { connectDB } from '@/lib/db/mongodb';

export const mediaController = {
  // Get all media with filters
  async getAllMedia(filters: any = {}) {
    try {
      await connectDB();
      
      const {
        type,
        category,
        tags,
        search,
        courseId,
        uploadedBy,
        page = 1,
        limit = 20
      } = filters;

      let query: any = {};

      if (type) query.type = type;
      if (category) query.category = category;
      if (courseId) query.courseId = courseId;
      if (uploadedBy) query.uploadedBy = uploadedBy;
      if (tags) {
        const tagArray = Array.isArray(tags) ? tags : [tags];
        query.tags = { $in: tagArray };
      }
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags: { $regex: search, $options: 'i' } }
        ];
      }

      const skip = (page - 1) * limit;
      const media = await Media.find(query)
        .populate('uploadedBy', 'name email')
        .populate('courseId', 'title')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Media.countDocuments(query);

      return {
        media,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error fetching media:', error);
      return {
        media: [],
        pagination: {
          total: 0,
          page: 1,
          limit: 20,
          pages: 0
        }
      };
    }
  },

  // Get media by ID
  async getMediaById(id: string) {
    try {
      await connectDB();
      
      const media = await Media.findById(id)
        .populate('uploadedBy', 'name email')
        .populate('courseId', 'title');

      if (!media) {
        throw new Error('Media not found');
      }

      return media;
    } catch (error) {
      console.error('Error fetching media:', error);
      throw new Error('Media not found');
    }
  },

  // Create new media
  async createMedia(data: any) {
    try {
      await connectDB();
      
      // Check if uploadedBy is a valid ObjectId, if not create a default one
      const mongoose = require('mongoose');
      const isValidObjectId = data.uploadedBy && /^[0-9a-fA-F]{24}$/.test(data.uploadedBy);
      const uploadedBy = isValidObjectId ? data.uploadedBy : new mongoose.Types.ObjectId();
      
      const newMedia = new Media({
        ...data,
        uploadedBy,
        downloads: 0,
        views: 0
      });
      
      const savedMedia = await newMedia.save();
      return savedMedia;
    } catch (error) {
      console.error('Error creating media:', error);
      throw new Error('Failed to create media');
    }
  },

  // Update media
  async updateMedia(id: string, data: any) {
    try {
      await connectDB();
      
      const updatedMedia = await Media.findByIdAndUpdate(
        id,
        { ...data, updatedAt: new Date() },
        { new: true, runValidators: true }
      );

      if (!updatedMedia) {
        throw new Error('Media not found');
      }

      return updatedMedia;
    } catch (error) {
      console.error('Error updating media:', error);
      throw new Error('Failed to update media');
    }
  },

  // Delete media
  async deleteMedia(id: string) {
    try {
      await connectDB();
      
      const deletedMedia = await Media.findByIdAndDelete(id);

      if (!deletedMedia) {
        throw new Error('Media not found');
      }

      return deletedMedia;
    } catch (error) {
      console.error('Error deleting media:', error);
      throw new Error('Failed to delete media');
    }
  },

  // Increment download count
  async incrementDownloads(id: string) {
    try {
      await connectDB();
      
      await Media.findByIdAndUpdate(id, { $inc: { downloads: 1 } });
      return true;
    } catch (error) {
      console.error('Error incrementing downloads:', error);
      return false;
    }
  },

  // Get media statistics
  async getMediaStats(uploadedBy?: string) {
    try {
      await connectDB();
      
      const query = uploadedBy ? { uploadedBy } : {};

      const totalFiles = await Media.countDocuments(query);
      const totalSizeResult = await Media.aggregate([
        ...(uploadedBy ? [{ $match: { uploadedBy } }] : []),
        { $group: { _id: null, totalSize: { $sum: '$fileSize' } } }
      ]);
      const totalSize = totalSizeResult[0]?.totalSize || 0;

      const totalDownloadsResult = await Media.aggregate([
        ...(uploadedBy ? [{ $match: { uploadedBy } }] : []),
        { $group: { _id: null, totalDownloads: { $sum: '$downloads' } } }
      ]);
      const totalDownloads = totalDownloadsResult[0]?.totalDownloads || 0;

      const totalViewsResult = await Media.aggregate([
        ...(uploadedBy ? [{ $match: { uploadedBy } }] : []),
        { $group: { _id: null, totalViews: { $sum: '$views' } } }
      ]);
      const totalViews = totalViewsResult[0]?.totalViews || 0;

      const byType = await Media.aggregate([
        ...(uploadedBy ? [{ $match: { uploadedBy } }] : []),
        {
          $group: {
            _id: '$type',
            count: { $sum: 1 },
            size: { $sum: '$fileSize' }
          }
        }
      ]);

      const byCategory = await Media.aggregate([
        ...(uploadedBy ? [{ $match: { uploadedBy } }] : []),
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 }
          }
        }
      ]);

      return {
        overview: {
          totalFiles,
          totalSize,
          totalDownloads,
          totalViews
        },
        byType,
        byCategory
      };
    } catch (error) {
      console.error('Error fetching media stats:', error);
      return {
        overview: {
          totalFiles: 0,
          totalSize: 0,
          totalDownloads: 0,
          totalViews: 0
        },
        byType: [],
        byCategory: []
      };
    }
  }
};

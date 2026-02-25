import { connectDB } from '@/lib/db/mongodb';
import Course from '@/lib/models/Course';

export interface CourseData {
  title: string;
  category: string;
  instructor: string;
  description: string;
  modules?: any[];
  status?: 'draft' | 'published' | 'archived';
  duration?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  tags?: string[];
  thumbnail?: string;
}

export class CourseController {
  static async getAllCourses(userId: string, filters?: {
    status?: string;
    category?: string;
    search?: string;
  }) {
    try {
      await connectDB();
      
      // Build query - only filter by userId if it's a valid ObjectId
      let query: any = {};
      
      // Check if userId is a valid ObjectId format (24 hex characters)
      const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(userId);
      if (isValidObjectId) {
        query.createdBy = userId;
      }
      
      if (filters?.status && filters.status !== 'all') {
        query.status = filters.status;
      }
      
      if (filters?.category) {
        query.category = filters.category;
      }
      
      if (filters?.search) {
        const searchRegex = new RegExp(filters.search, 'i');
        query.$or = [
          { title: searchRegex },
          { instructor: searchRegex },
          { description: searchRegex }
        ];
      }
      
      const courses = await Course.find(query).sort({ updatedAt: -1 }).lean();
      
      // Convert _id to id for frontend
      const formattedCourses = courses.map(course => ({
        ...course,
        id: course._id.toString(),
        _id: undefined
      }));
      
      return formattedCourses;
    } catch (error) {
      console.error('Error fetching courses:', error);
      // Return empty array instead of throwing error
      return [];
    }
  }

  static async getCourseById(courseId: string, userId: string) {
    try {
      await connectDB();
      
      const course = await (Course as any).findById(courseId).lean();
      
      if (!course) {
        throw new Error('Course not found');
      }
      
      // Only check ownership if userId is a valid ObjectId
      const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(userId);
      if (isValidObjectId && course.createdBy && course.createdBy.toString() !== userId) {
        throw new Error('Course not found');
      }
      
      // Convert _id to id for frontend
      return {
        ...course,
        id: course._id.toString(),
        _id: undefined
      };
    } catch (error) {
      console.error('Error fetching course:', error);
      throw new Error('Course not found');
    }
  }

  static async createCourse(courseData: CourseData, userId: string) {
    try {
      await connectDB();
      
      // Validate required fields
      const { title, category, instructor, description } = courseData;
      if (!title || !category || !instructor || !description) {
        throw new Error('Title, category, instructor, and description are required');
      }
      
      // Check if userId is a valid ObjectId format, if not create a default one
      const mongoose = require('mongoose');
      const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(userId);
      const createdBy = isValidObjectId ? userId : new mongoose.Types.ObjectId();
      
      const newCourse = new Course({
        ...courseData,
        createdBy,
        modules: courseData.modules || []
      });
      
      const savedCourse = await newCourse.save();
      const courseObj = savedCourse.toObject();
      
      // Convert _id to id for frontend
      return {
        ...courseObj,
        id: courseObj._id.toString(),
        _id: undefined
      };
    } catch (error: any) {
      console.error('Error creating course:', error);
      throw new Error(error.message || 'Failed to create course');
    }
  }

  static async updateCourse(courseId: string, courseData: Partial<CourseData>, userId: string) {
    try {
      await connectDB();
      
      const course = await (Course as any).findById(courseId);
      
      if (!course) {
        throw new Error('Course not found');
      }
      
      // Only check ownership if userId is a valid ObjectId
      const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(userId);
      if (isValidObjectId && course.createdBy && course.createdBy.toString() !== userId) {
        throw new Error('Course not found');
      }
      
      Object.assign(course, courseData);
      course.updatedAt = new Date();
      
      const updatedCourse = await course.save();
      const courseObj = updatedCourse.toObject();
      
      // Convert _id to id for frontend
      return {
        ...courseObj,
        id: courseObj._id.toString(),
        _id: undefined
      };
    } catch (error: any) {
      console.error('Error updating course:', error);
      throw new Error(error.message || 'Failed to update course');
    }
  }

  static async deleteCourse(courseId: string, userId: string) {
    try {
      await connectDB();
      
      // Check if userId is a valid ObjectId
      const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(userId);
      
      let deletedCourse;
      if (isValidObjectId) {
        // If valid ObjectId, check ownership
        deletedCourse = await (Course as any).findOneAndDelete({ 
          _id: courseId, 
          createdBy: userId 
        });
      } else {
        // If not valid ObjectId (like "1"), just delete by ID
        deletedCourse = await (Course as any).findByIdAndDelete(courseId);
      }
      
      if (!deletedCourse) {
        throw new Error('Course not found');
      }
      
      return { success: true, message: 'Course deleted successfully' };
    } catch (error: any) {
      console.error('Error deleting course:', error);
      throw new Error(error.message || 'Failed to delete course');
    }
  }

  static async duplicateCourse(courseId: string, userId: string) {
    try {
      await connectDB();
      
      const originalCourse = await (Course as any).findOne({ 
        _id: courseId, 
        createdBy: userId 
      });
      
      if (!originalCourse) {
        throw new Error('Course not found');
      }
      
      const duplicatedCourse = new Course({
        title: `${originalCourse.title} (Copy)`,
        category: originalCourse.category,
        instructor: originalCourse.instructor,
        description: originalCourse.description,
        modules: originalCourse.modules,
        duration: originalCourse.duration,
        difficulty: originalCourse.difficulty,
        tags: originalCourse.tags,
        thumbnail: originalCourse.thumbnail,
        status: 'draft',
        createdBy: userId
      });
      
      const savedCourse = await duplicatedCourse.save();
      return savedCourse;
    } catch (error: any) {
      console.error('Error duplicating course:', error);
      throw new Error(error.message || 'Failed to duplicate course');
    }
  }

  static async getCourseStats(userId: string) {
    try {
      await connectDB();
      
      const statusStats = await Course.aggregate([
        { $match: { createdBy: userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);
      
      const categoryStats = await Course.aggregate([
        { $match: { createdBy: userId } },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]);
      
      const totalCourses = await Course.countDocuments({ createdBy: userId });
      
      // Format status stats
      const formattedStatusStats = {
        total: totalCourses,
        published: statusStats.find(s => s._id === 'published')?.count || 0,
        draft: statusStats.find(s => s._id === 'draft')?.count || 0,
        archived: statusStats.find(s => s._id === 'archived')?.count || 0,
      };
      
      return {
        statusStats: formattedStatusStats,
        categoryStats
      };
    } catch (error) {
      console.error('Error fetching course stats:', error);
      throw new Error('Failed to fetch course statistics');
    }
  }

  static async publishCourse(courseId: string, userId: string) {
    try {
      await connectDB();
      
      const course = await (Course as any).findOne({ 
        _id: courseId, 
        createdBy: userId 
      });
      
      if (!course) {
        throw new Error('Course not found');
      }
      
      // Validation before publishing
      if (!course.title || !course.description || course.modules.length === 0) {
        throw new Error('Course must have title, description, and at least one module before publishing');
      }
      
      course.status = 'published';
      course.updatedAt = new Date();
      
      const updatedCourse = await course.save();
      return updatedCourse;
    } catch (error: any) {
      console.error('Error publishing course:', error);
      throw new Error(error.message || 'Failed to publish course');
    }
  }
}
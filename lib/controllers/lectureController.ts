// Lecture Controller for MongoDB
import connectDB from '@/lib/db/mongodb';
import Lecture from '@/lib/models/Lecture';
import Module from '@/lib/models/Module';
import { AppError } from '@/lib/middleware/errorHandler';

export class LectureController {
  static async getAll(moduleId: string) {
    await connectDB();

    const lectures = await Lecture.find({ moduleId })
      .sort({ order: 1 })
      .lean();

    return lectures.map((l: any) => ({
      id: l._id.toString(),
      moduleId: l.moduleId.toString(),
      courseId: l.courseId.toString(),
      title: l.title,
      type: l.type,
      content: l.content,
      order: l.order,
      duration: l.duration,
      isCompleted: l.isCompleted,
      videoUrl: l.videoUrl,
      attachments: l.attachments,
      createdAt: l.createdAt,
      updatedAt: l.updatedAt,
    }));
  }

  static async getById(id: string) {
    await connectDB();

    const lecture = await Lecture.findById(id).lean();

    if (!lecture) {
      throw new AppError('Lecture not found', 404);
    }

    return {
      id: lecture._id.toString(),
      moduleId: lecture.moduleId.toString(),
      courseId: lecture.courseId.toString(),
      title: lecture.title,
      type: lecture.type,
      content: lecture.content,
      order: lecture.order,
      duration: lecture.duration,
      isCompleted: lecture.isCompleted,
      videoUrl: lecture.videoUrl,
      attachments: lecture.attachments,
      createdAt: lecture.createdAt,
      updatedAt: lecture.updatedAt,
    };
  }

  static async create(moduleId: string, data: any) {
    await connectDB();

    // Verify module exists
    const module = await Module.findById(moduleId);
    if (!module) {
      throw new AppError('Module not found', 404);
    }

    // Get the next order number
    const lastLecture = await Lecture.findOne({ moduleId })
      .sort({ order: -1 })
      .lean();
    
    const nextOrder = lastLecture ? lastLecture.order + 1 : 1;

    const lecture = await Lecture.create({
      moduleId,
      courseId: module.courseId,
      title: data.title,
      type: data.type || 'video',
      content: data.content || '',
      order: data.order || nextOrder,
      duration: data.duration || 0,
      isCompleted: false,
      videoUrl: data.videoUrl || '',
      attachments: data.attachments || [],
    });

    return {
      id: lecture._id.toString(),
      ...lecture.toObject(),
    };
  }

  static async update(id: string, data: any) {
    await connectDB();

    const lecture = await Lecture.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!lecture) {
      throw new AppError('Lecture not found', 404);
    }

    return {
      id: lecture._id.toString(),
      ...lecture.toObject(),
    };
  }

  static async delete(id: string) {
    await connectDB();

    const lecture = await Lecture.findByIdAndDelete(id);

    if (!lecture) {
      throw new AppError('Lecture not found', 404);
    }

    // Reorder remaining lectures
    await Lecture.updateMany(
      { moduleId: lecture.moduleId, order: { $gt: lecture.order } },
      { $inc: { order: -1 } }
    );

    return { success: true, message: 'Lecture deleted successfully' };
  }

  static async reorder(moduleId: string, lectureOrders: { id: string; order: number }[]) {
    await connectDB();

    // Update all lecture orders in a transaction
    const bulkOps = lectureOrders.map(({ id, order }) => ({
      updateOne: {
        filter: { _id: id, moduleId },
        update: { $set: { order } },
      },
    }));

    await Lecture.bulkWrite(bulkOps);

    return { success: true, message: 'Lectures reordered successfully' };
  }
}

export default LectureController;

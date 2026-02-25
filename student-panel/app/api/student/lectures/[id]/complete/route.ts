import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/utils/auth';
import connectDB from '@/lib/db/mongodb';
import Student from '@/lib/models/Student';
import Lecture from '@/lib/models/Lecture';
import Module from '@/lib/models/Module';
import Enrollment from '@/lib/models/Enrollment';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { success: false, message: 'Invalid token' },
        { status: 401 }
      );
    }

    await connectDB();

    const student = await Student.findOne({ userId: decoded.userId });
    if (!student) {
      return NextResponse.json(
        { success: false, message: 'Student not found' },
        { status: 404 }
      );
    }

    const lecture = await Lecture.findById(params.id);
    if (!lecture) {
      return NextResponse.json(
        { success: false, message: 'Lecture not found' },
        { status: 404 }
      );
    }

    const module = await Module.findById(lecture.moduleId);
    if (!module) {
      return NextResponse.json(
        { success: false, message: 'Module not found' },
        { status: 404 }
      );
    }

    // Find enrollment
    const enrollment = await Enrollment.findOne({
      studentId: student._id,
      courseId: module.courseId,
    });

    if (!enrollment) {
      return NextResponse.json(
        { success: false, message: 'Not enrolled in this course' },
        { status: 403 }
      );
    }

    // Add lecture to completed if not already
    if (!enrollment.completedLectures.includes(lecture._id)) {
      enrollment.completedLectures.push(lecture._id);

      // Calculate progress
      const allModules = await Module.find({ courseId: module.courseId });
      let totalLectures = 0;
      
      for (const mod of allModules) {
        const lectureCount = await Lecture.countDocuments({ moduleId: mod._id });
        totalLectures += lectureCount;
      }

      const progress = totalLectures > 0 
        ? Math.round((enrollment.completedLectures.length / totalLectures) * 100)
        : 0;

      enrollment.progress = progress;

      // Update status if completed
      if (progress === 100) {
        enrollment.status = 'completed';
      }

      await enrollment.save();
    }

    return NextResponse.json({
      success: true,
      message: 'Lecture marked as complete',
      data: {
        progress: enrollment.progress,
        completedLectures: enrollment.completedLectures.length,
      },
    });
  } catch (error: any) {
    console.error('Mark Complete API Error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

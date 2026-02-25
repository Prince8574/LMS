import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/utils/auth';
import connectDB from '@/lib/db/mongodb';
import Student from '@/lib/models/Student';
import Course from '@/lib/models/Course';
import Enrollment from '@/lib/models/Enrollment';
import Module from '@/lib/models/Module';
import Lecture from '@/lib/models/Lecture';

export async function GET(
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

    // Check enrollment
    const enrollment = await Enrollment.findOne({
      studentId: student._id,
      courseId: params.id,
    });

    if (!enrollment) {
      return NextResponse.json(
        { success: false, message: 'Not enrolled in this course' },
        { status: 403 }
      );
    }

    // Get course
    const course = await Course.findById(params.id);
    if (!course) {
      return NextResponse.json(
        { success: false, message: 'Course not found' },
        { status: 404 }
      );
    }

    // Get modules with lectures
    const modules = await Module.find({ courseId: course._id }).sort({ order: 1 });
    
    const modulesWithLectures = await Promise.all(
      modules.map(async (module) => {
        const lectures = await Lecture.find({ moduleId: module._id }).sort({ order: 1 });
        
        return {
          _id: module._id,
          title: module.title,
          lectures: lectures.map(lecture => ({
            _id: lecture._id,
            title: lecture.title,
            type: lecture.type,
            duration: lecture.duration,
            isCompleted: enrollment.completedLectures.includes(lecture._id),
          })),
        };
      })
    );

    const courseData = {
      course: {
        _id: course._id,
        title: course.title,
        description: course.description,
        instructor: 'Instructor Name',
        thumbnail: course.thumbnail,
      },
      modules: modulesWithLectures,
      progress: enrollment.progress,
    };

    return NextResponse.json({
      success: true,
      data: courseData,
    });
  } catch (error: any) {
    console.error('Course Content API Error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

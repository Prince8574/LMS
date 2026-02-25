import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/utils/auth';
import connectDB from '@/lib/db/mongodb';
import Student from '@/lib/models/Student';
import Enrollment from '@/lib/models/Enrollment';
import Course from '@/lib/models/Course';

export async function GET(request: NextRequest) {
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

    const enrollments = await Enrollment.find({ studentId: student._id })
      .populate('courseId')
      .sort({ enrollmentDate: -1 });

    const coursesData = enrollments.map(enrollment => ({
      _id: enrollment.courseId._id,
      title: enrollment.courseId.title,
      description: enrollment.courseId.description,
      thumbnail: enrollment.courseId.thumbnail,
      progress: enrollment.progress,
      status: enrollment.status,
      instructor: 'Instructor Name',
      category: enrollment.courseId.category,
      level: enrollment.courseId.level,
      enrollmentDate: enrollment.enrollmentDate,
    }));

    return NextResponse.json({
      success: true,
      data: coursesData,
    });
  } catch (error: any) {
    console.error('My Courses API Error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

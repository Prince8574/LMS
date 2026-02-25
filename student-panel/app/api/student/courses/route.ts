import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/utils/auth';
import connectDB from '@/lib/db/mongodb';
import Student from '@/lib/models/Student';
import Course from '@/lib/models/Course';
import Enrollment from '@/lib/models/Enrollment';

export async function GET(request: NextRequest) {
  try {
    // Verify token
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

    // Get student
    const student = await Student.findOne({ userId: decoded.userId });

    // Get all published courses
    const courses = await Course.find({ status: 'published' }).lean();

    // Get student's enrollments if student exists
    let enrolledCourseIds: string[] = [];
    if (student) {
      const enrollments = await Enrollment.find({ studentId: student._id }).lean();
      enrolledCourseIds = enrollments.map(e => e.courseId.toString());
    }

    // Format courses with enrollment status
    const formattedCourses = courses.map((course: any) => ({
      _id: course._id.toString(),
      title: course.title,
      description: course.description || 'No description available',
      thumbnail: course.thumbnail,
      instructor: course.instructor || 'Instructor',
      category: course.category || 'General',
      difficulty: course.difficulty || 'beginner',
      duration: course.duration || 'N/A',
      enrolledStudents: course.enrolledStudents || 0,
      completionRate: course.completionRate || 0,
      tags: course.tags || [],
      isEnrolled: enrolledCourseIds.includes(course._id.toString())
    }));

    return NextResponse.json({
      success: true,
      data: formattedCourses
    });
  } catch (error: any) {
    console.error('Courses API Error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

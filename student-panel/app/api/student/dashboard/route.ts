import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/utils/auth';
import connectDB from '@/lib/db/mongodb';
import Student from '@/lib/models/Student';
import Enrollment from '@/lib/models/Enrollment';
import Course from '@/lib/models/Course';

export async function GET(request: NextRequest) {
  try {
    // Verify token
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      console.log('Dashboard API: No token provided');
      return NextResponse.json(
        { success: false, message: 'Unauthorized - No token provided' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      console.log('Dashboard API: Invalid token');
      return NextResponse.json(
        { success: false, message: 'Invalid token - Please login again' },
        { status: 401 }
      );
    }

    console.log('Dashboard API: Token verified for user:', decoded.userId);

    await connectDB();

    // Get student data
    const student = await Student.findOne({ userId: decoded.userId });
    if (!student) {
      // Return empty dashboard for users without student profile
      return NextResponse.json({
        success: true,
        data: {
          student: {
            name: decoded.name || 'Student',
            studentId: 'N/A',
            email: decoded.email || '',
            avatar: '',
          },
          stats: {
            enrolledCourses: 0,
            completedCourses: 0,
            inProgressCourses: 0,
            averageProgress: 0,
          },
          enrolledCourses: [],
          upcomingAssignments: [],
          recentGrades: [],
          announcements: [
            {
              _id: '1',
              title: 'Welcome to LearnSync!',
              message: 'Start your learning journey by browsing our courses.',
              date: new Date().toISOString(),
            },
          ],
        },
      });
    }

    // Get enrollments with course details
    const enrollments = await Enrollment.find({ studentId: student._id })
      .sort({ enrollmentDate: -1 })
      .lean();

    // Get course IDs
    const courseIds = enrollments.map(e => e.courseId);
    
    // Fetch courses separately
    const courses = await Course.find({ _id: { $in: courseIds } }).lean();
    const courseMap = new Map(courses.map(c => [c._id.toString(), c]));

    // Calculate stats
    const enrolledCourses = enrollments.length;
    const completedCourses = enrollments.filter(e => e.status === 'completed').length;
    const inProgressCourses = enrollments.filter(e => e.status === 'active').length;
    const averageProgress = enrollments.length > 0
      ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
      : 0;

    // Format enrolled courses
    const enrolledCoursesData = enrollments.slice(0, 6).map(enrollment => {
      const course = courseMap.get(enrollment.courseId.toString());
      return {
        _id: enrollment.courseId,
        title: course?.title || 'Unknown Course',
        thumbnail: course?.thumbnail,
        progress: enrollment.progress,
        status: enrollment.status,
        instructor: course?.instructor || 'Instructor',
      };
    });

    // Mock data for upcoming assignments (TODO: Create Assignment model)
    const upcomingAssignments = [
      {
        _id: '1',
        title: 'JavaScript Basics Quiz',
        courseName: 'Web Development Fundamentals',
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'pending',
      },
      {
        _id: '2',
        title: 'React Component Project',
        courseName: 'Advanced React',
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'pending',
      },
      {
        _id: '3',
        title: 'Database Design Assignment',
        courseName: 'Database Management',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'pending',
      },
    ];

    // Mock data for recent grades (TODO: Create Grade model)
    const recentGrades = [
      {
        _id: '1',
        assignmentName: 'HTML/CSS Project',
        courseName: 'Web Development Fundamentals',
        grade: 95,
        maxGrade: 100,
      },
      {
        _id: '2',
        assignmentName: 'JavaScript Functions',
        courseName: 'JavaScript Mastery',
        grade: 88,
        maxGrade: 100,
      },
      {
        _id: '3',
        assignmentName: 'SQL Queries',
        courseName: 'Database Management',
        grade: 92,
        maxGrade: 100,
      },
    ];

    // Mock data for announcements (TODO: Create Announcement model)
    const announcements = [
      {
        _id: '1',
        title: 'New Course Materials Available',
        message: 'Check out the new video lectures and practice exercises in your enrolled courses.',
        date: new Date().toISOString(),
      },
      {
        _id: '2',
        title: 'Upcoming Live Session',
        message: 'Join us for a live Q&A session this Friday at 3 PM.',
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        _id: '3',
        title: 'System Maintenance',
        message: 'The platform will be under maintenance on Sunday from 2 AM to 4 AM.',
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];

    // Prepare response
    const dashboardData = {
      student: {
        name: student.name,
        studentId: student.studentId,
        avatar: student.avatar,
        email: student.email,
      },
      stats: {
        enrolledCourses,
        completedCourses,
        inProgressCourses,
        averageProgress,
      },
      enrolledCourses: enrolledCoursesData,
      upcomingAssignments,
      recentGrades,
      announcements,
    };

    return NextResponse.json({
      success: true,
      data: dashboardData,
    });
  } catch (error: any) {
    console.error('Dashboard API Error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

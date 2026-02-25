// Dashboard Controller for MongoDB
import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import Student from '@/lib/models/Student';
import Enrollment from '@/lib/models/Enrollment';
import Course from '@/lib/models/Course';
import Media from '@/lib/models/Media';
import { DashboardStats } from '@/lib/types';

export class DashboardController {
  static async getStats(): Promise<DashboardStats> {
    await connectDB();

    // Get real statistics from database
    const totalStudents = await Student.countDocuments();
    const activeCourses = await Course.countDocuments({ status: { $ne: 'archived' } });
    const totalCourses = await Course.countDocuments();
    const totalMedia = await Media.countDocuments();
    
    // Calculate completion rate from enrollments
    const enrollments = await Enrollment.find().lean();
    const completedEnrollments = enrollments.filter(e => e.progress === 100).length;
    const completionRate = enrollments.length > 0 
      ? Math.round((completedEnrollments / enrollments.length) * 100) 
      : 0;

    // Get enrollment trends (last 8 weeks)
    const eightWeeksAgo = new Date();
    eightWeeksAgo.setDate(eightWeeksAgo.getDate() - 56);
    
    const recentEnrollments = await Enrollment.find({
      enrolled_at: { $gte: eightWeeksAgo }
    }).lean();

    // Group by week
    const enrollmentTrends = [];
    for (let i = 7; i >= 0; i--) {
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - (i * 7));
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);

      const weekEnrollments = recentEnrollments.filter(e => {
        const enrollDate = new Date(e.enrolled_at);
        return enrollDate >= weekStart && enrollDate < weekEnd;
      });

      const completed = weekEnrollments.filter(e => e.progress === 100).length;

      enrollmentTrends.push({
        week: `W${8 - i}`,
        enrolled: weekEnrollments.length,
        completed: completed
      });
    }

    // Get category distribution from courses
    const courses = await Course.find().lean();
    const categoryMap: any = {};
    let totalCoursesCount = 0;

    courses.forEach((course: any) => {
      const category = course.category || 'Other';
      if (!categoryMap[category]) {
        categoryMap[category] = 0;
      }
      categoryMap[category]++;
      totalCoursesCount++;
    });

    // Format category distribution
    const categoryDistribution: any = {
      total: totalCoursesCount
    };

    Object.keys(categoryMap).forEach(category => {
      const count = categoryMap[category];
      const percentage = totalCoursesCount > 0 
        ? Math.round((count / totalCoursesCount) * 100) 
        : 0;
      
      categoryDistribution[category.toLowerCase()] = {
        count,
        percentage
      };
    });

    return {
      totalStudents: totalStudents,
      totalStudentsChange: 0, // Can be calculated from previous period
      activeCourses: activeCourses,
      activeCoursesChange: 0,
      completionRate: completionRate,
      completionRateChange: 0,
      offlineSessions: enrollments.length,
      offlineSessionsPending: enrollments.filter(e => e.progress < 100).length,
      syncStatus: {
        active: true,
        devicesConnected: totalStudents,
        lastSync: '3 min ago',
        nextScheduled: '12:45 PM',
        itemsQueued: enrollments.filter(e => e.progress < 100).length,
      },
      enrollmentTrends: enrollmentTrends.length > 0 ? enrollmentTrends : [
        { week: 'W1', enrolled: 0, completed: 0 },
        { week: 'W2', enrolled: 0, completed: 0 },
        { week: 'W3', enrolled: 0, completed: 0 },
        { week: 'W4', enrolled: 0, completed: 0 },
        { week: 'W5', enrolled: 0, completed: 0 },
        { week: 'W6', enrolled: 0, completed: 0 },
        { week: 'W7', enrolled: 0, completed: 0 },
        { week: 'W8', enrolled: 0, completed: 0 },
      ],
      categoryDistribution: categoryDistribution,
    };
  }

  static async getRecentActivity(limit: number = 10) {
    await connectDB();

    const students = await Student.find()
      .populate('user_id', 'name')
      .limit(limit)
      .lean();

    const activities = await Promise.all(
      students.map(async (student: any) => {
        const enrollment = await Enrollment.findOne({ student_id: student._id })
          .lean();

        return {
          student_id: student._id.toString(),
          student_name: student.user_id?.name || 'Unknown',
          initials: student.initials,
          course_name: 'No course assigned',
          progress: enrollment?.progress || 0,
          last_active: student.updated_at,
          sync_status: 'Synced',
          status: student.status,
          color: student.color,
        };
      })
    );

    return activities;
  }

  static async getRecentEnrollments(limit: number = 10) {
    await connectDB();

    // Get recent enrollments with student and course details
    // Try both field naming conventions (student_id/course_id and studentId/courseId)
    const recentEnrollments = await Enrollment.find()
      .sort({ enrolled_at: -1, enrollmentDate: -1, createdAt: -1 })
      .limit(limit)
      .lean();

    const formattedEnrollments = await Promise.all(
      recentEnrollments.map(async (enrollment: any) => {
        // Handle both naming conventions
        const studentId = enrollment.student_id || enrollment.studentId;
        const courseId = enrollment.course_id || enrollment.courseId;
        const enrolledAt = enrollment.enrolled_at || enrollment.enrollmentDate || enrollment.createdAt;

        // Get student details
        const student: any = await Student.findById(studentId).lean().exec();
        
        // Get name and email from student record directly (student panel format)
        // or from user reference (admin panel format)
        let studentName = 'Unknown Student';
        let studentEmail = '';
        let studentAvatar = '';
        let studentColor = '#3b82f6';
        
        if (student) {
          // Student panel format - has name directly
          if (student.name) {
            studentName = student.name;
            studentEmail = student.email || '';
            studentAvatar = student.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
            studentColor = student.color || '#3b82f6';
          } 
          // Admin panel format - needs to get from user
          else if (student.user_id) {
            const user: any = await User.findById(student.user_id).lean().exec();
            if (user) {
              studentName = user.name || 'Unknown Student';
              studentEmail = user.email || '';
            }
            studentAvatar = student.initials || '';
            studentColor = student.color || '#3b82f6';
          }
        }
        
        // Get course details
        let course: any = null;
        if (courseId) {
          course = await (Course as any).findById(courseId).lean().exec();
        }
        
        return {
          id: enrollment._id.toString(),
          studentId: studentId?.toString() || '',
          studentName: studentName,
          studentEmail: studentEmail,
          studentAvatar: studentAvatar,
          studentColor: studentColor,
          courseId: courseId?.toString() || '',
          courseName: course?.title || 'Unknown Course',
          courseThumbnail: course?.thumbnail || '',
          enrolledAt: enrolledAt,
          progress: enrollment.progress || 0,
          status: enrollment.status || 'active',
          timeAgo: this.getTimeAgo(enrolledAt)
        };
      })
    );

    return formattedEnrollments.filter(e => e.studentId && e.courseId);
  }

  private static getTimeAgo(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - new Date(date).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  }
}

export default DashboardController;

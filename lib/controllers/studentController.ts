// Student Controller for MongoDB
import connectDB from '@/lib/db/mongodb';
import Student from '@/lib/models/Student';
import Enrollment from '@/lib/models/Enrollment';
import Course from '@/lib/models/Course';
import { AppError } from '@/lib/middleware/errorHandler';

export class StudentController {
  static async getAll(params: any = {}) {
    await connectDB();

    const { status, search, page = 1, limit = 100 } = params;
    const skip = (page - 1) * limit;

    // Build query
    const query: any = {};
    if (status) query.status = status;

    // Get students with populated user data
    let students = await Student.find(query)
      .populate('user_id', 'name email avatar')
      .skip(skip)
      .limit(limit)
      .sort({ updated_at: -1, updatedAt: -1 })
      .lean();

    // Filter by search if provided
    if (search) {
      students = students.filter((s: any) => {
        const userData = s.user_id || {};
        const name = userData.name || s.name || 'Unknown';
        const email = userData.email || s.email || '';
        return (
          name.toLowerCase().includes(search.toLowerCase()) ||
          email.toLowerCase().includes(search.toLowerCase())
        );
      });
    }

    const total = await Student.countDocuments(query);

    // Get enrollments for each student to calculate progress
    const studentsWithProgress = await Promise.all(
      students.map(async (s: any) => {
        // Handle both naming conventions (student_id and studentId)
        const enrollments = await Enrollment.find({
          $or: [
            { student_id: s._id },
            { studentId: s._id }
          ]
        }).lean();
        
        const totalProgress = enrollments.reduce((sum, e) => sum + (e.progress || 0), 0);
        const avgProgress = enrollments.length > 0 
          ? Math.round(totalProgress / enrollments.length) 
          : 0;

        // Get data from populated user or fallback
        const userData = s.user_id || {};
        const name = userData.name || s.name || 'Unknown';
        const email = userData.email || s.email || 'unknown@email.com';
        const avatar = userData.avatar || s.avatar || null;
        
        // Generate initials from name
        const initials = s.initials || name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();

        return {
          id: s._id.toString(),
          user_id: s.userId || s.user_id,
          name: name,
          email: email,
          initials: initials,
          color: s.color || '#3b82f6',
          device: s.device || 'Unknown',
          status: s.status || 'active',
          courses: enrollments.length,
          progress: avgProgress,
          avatar: avatar || initials,
          created_at: s.created_at || s.createdAt,
          updated_at: s.updated_at || s.updatedAt,
        };
      })
    );

    return {
      students: studentsWithProgress,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  static async getById(id: string) {
    await connectDB();

    const student: any = await Student.findById(id).populate('user_id', 'name email avatar').lean();

    if (!student) {
      throw new AppError('Student not found', 404);
    }

    // Get data from populated user or fallback to student fields
    const userData = student.user_id || {};
    const name = userData.name || student.name || 'Unknown';
    const email = userData.email || student.email || 'unknown@email.com';
    const avatar = userData.avatar || student.avatar || null;
    const phone = student.phone || '';
    
    // Generate initials from name
    const initials = student.initials || name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();

    // Get enrollments with course details - handle both field naming conventions
    const enrollments: any[] = await Enrollment.find({
      $or: [
        { student_id: id },
        { studentId: id }
      ]
    }).lean();

    // Manually populate courses for each enrollment
    const enrollmentsWithCourses = await Promise.all(
      enrollments.map(async (e: any) => {
        const courseId = e.course_id || e.courseId;
        if (courseId) {
          const course: any = await (Course as any).findById(courseId).lean().exec();
          return { ...e, course };
        }
        return { ...e, course: null };
      })
    );

    const totalProgress = enrollmentsWithCourses.reduce((sum, e) => sum + (e.progress || 0), 0);
    const avgProgress = enrollmentsWithCourses.length > 0 
      ? Math.round(totalProgress / enrollmentsWithCourses.length) 
      : 0;

    const completedCourses = enrollmentsWithCourses.filter(e => e.progress === 100).length;

    return {
      id: student._id.toString(),
      name: name,
      email: email,
      phone: phone,
      avatar: avatar || initials,
      joinedDate: student.created_at || student.createdAt || student.enrollmentDate,
      lastActive: student.updated_at || student.updatedAt,
      status: student.status || 'active',
      totalCourses: enrollmentsWithCourses.length,
      completedCourses,
      averageProgress: avgProgress,
      totalTimeSpent: this.calculateTotalTime(enrollmentsWithCourses),
      device: student.device || 'Unknown',
      location: 'Unknown',
      enrolledCourses: enrollmentsWithCourses.map((e: any) => {
        const course = e.course;
        return {
          id: course?._id?.toString() || '',
          title: course?.title || 'Unknown Course',
          thumbnail: course?.thumbnail || '',
          progress: e.progress || 0,
          status: this.getCourseStatus(e.progress || 0),
          enrolledDate: e.enrolled_at || e.enrollmentDate,
          lastAccessed: e.last_accessed || e.updated_at || e.updatedAt,
          completedLessons: e.completed_lessons || 0,
          totalLessons: course?.modules?.reduce((sum: number, m: any) => sum + (m.lectures?.length || 0), 0) || 0,
          timeSpent: this.formatTime(e.time_spent || 0),
          grade: e.grade
        };
      })
    };
  }

  static async create(data: any) {
    await connectDB();

    const student = await Student.create({
      user_id: data.user_id,
      initials: data.initials,
      color: data.color || '#3b82f6',
      device: data.device || 'Unknown',
      status: data.status || 'active',
      courses_enrolled: data.courses_enrolled || 0,
      avg_progress: data.avg_progress || 0,
    });

    return {
      id: student._id.toString(),
      ...student.toObject(),
    };
  }

  static async update(id: string, data: any) {
    await connectDB();

    const student = await Student.findByIdAndUpdate(
      id,
      { $set: { ...data, updated_at: new Date() } },
      { new: true, runValidators: true }
    );

    if (!student) {
      throw new AppError('Student not found', 404);
    }

    return {
      success: true,
      student: {
        id: student._id.toString(),
        status: student.status
      }
    };
  }

  static async delete(id: string) {
    await connectDB();

    const student = await Student.findById(id);

    if (!student) {
      throw new AppError('Student not found', 404);
    }

    // Delete all enrollments
    const enrollments = await Enrollment.deleteMany({ student_id: id });

    // Delete student
    await Student.findByIdAndDelete(id);

    return { 
      success: true, 
      data: {
        deletedRecords: {
          enrollments: enrollments.deletedCount,
          progressRecords: 0,
          certificates: 0,
          activityLogs: 0,
          supportTickets: 0,
          uploadedFiles: 0
        }
      }
    };
  }

  static async getEnrollments(studentId: string) {
    await connectDB();

    const enrollments = await Enrollment.find({ student_id: studentId })
      .populate('course_id', 'title')
      .sort({ enrolled_at: -1 })
      .lean();

    return enrollments.map((e: any) => ({
      id: e._id.toString(),
      course_id: e.course_id?._id?.toString(),
      course_title: e.course_id?.title,
      progress: e.progress,
      status: e.status,
      enrolled_at: e.enrolled_at,
    }));
  }

  static async enrollInCourse(studentId: string, courseId: string) {
    await connectDB();

    console.log('🔍 enrollInCourse called with:', { studentId, courseId });

    // Validate IDs
    if (!studentId || !courseId) {
      console.error('❌ Missing IDs:', { studentId, courseId });
      throw new AppError('Student ID and Course ID are required', 400);
    }

    // Check if student exists
    const student = await Student.findById(studentId);
    if (!student) {
      console.error('❌ Student not found:', studentId);
      throw new AppError('Student not found', 404);
    }
    console.log('✅ Student found:', student._id);

    // Check if already enrolled - handle both naming conventions
    const existingEnrollment = await Enrollment.findOne({
      $or: [
        { student_id: studentId, course_id: courseId },
        { studentId: studentId, courseId: courseId }
      ]
    });

    if (existingEnrollment) {
      console.error('❌ Already enrolled:', existingEnrollment._id);
      throw new AppError('Student is already enrolled in this course', 400);
    }
    console.log('✅ No existing enrollment found');

    // Create enrollment with proper field names
    console.log('🔨 Creating enrollment with:', {
      student_id: studentId,
      course_id: courseId,
      progress: 0,
      status: 'active',
      enrolled_at: new Date()
    });

    const enrollment = await Enrollment.create({
      student_id: studentId,
      course_id: courseId,
      progress: 0,
      status: 'active',
      enrolled_at: new Date()
    });

    console.log('✅ Enrollment created:', enrollment._id);

    return {
      id: enrollment._id.toString(),
      student_id: studentId,
      course_id: courseId,
      progress: enrollment.progress,
      status: enrollment.status,
      enrolled_at: enrollment.enrolled_at
    };
  }

  // Helper methods
  private static getCourseStatus(progress: number): 'in_progress' | 'completed' | 'not_started' {
    if (progress === 0) return 'not_started';
    if (progress === 100) return 'completed';
    return 'in_progress';
  }

  private static calculateTotalTime(enrollments: any[]): string {
    const totalMinutes = enrollments.reduce((sum, e) => sum + (e.time_spent || 0), 0);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}h ${minutes}m`;
  }

  private static formatTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  }
}

export default StudentController;

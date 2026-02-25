import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db/mongodb';
import Enrollment from '@/lib/models/Enrollment';
import Student from '@/lib/models/Student';
import Course from '@/lib/models/Course';
import jwt from 'jsonwebtoken';

// POST /api/student/courses/[id]/enroll
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  console.log('\n========================================');
  console.log('🚀 Student Enrollment API called');
  console.log('📦 Course ID from params:', params.id);
  console.log('🔗 Request URL:', request.url);
  console.log('========================================\n');
  
  try {
    await connectDB();
    console.log('✅ Database connected');

    // Get token from Authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('❌ No authorization token');
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    
    // Verify token
    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      console.log('✅ Token verified:', decoded);
    } catch (err) {
      console.error('❌ Invalid token:', err);
      return NextResponse.json(
        { success: false, message: 'Invalid token' },
        { status: 401 }
      );
    }

    const studentEmail = decoded.email;
    const courseId = params.id;

    console.log('👤 Student email:', studentEmail);
    console.log('📚 Course ID:', courseId);

    // Find student by email
    const student = await Student.findOne({ email: studentEmail });
    if (!student) {
      console.error('❌ Student not found');
      return NextResponse.json(
        { success: false, message: 'Student not found' },
        { status: 404 }
      );
    }

    console.log('✅ Student found:', student._id);

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      console.error('❌ Course not found');
      return NextResponse.json(
        { success: false, message: 'Course not found' },
        { status: 404 }
      );
    }

    console.log('✅ Course found:', course.title);

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
      $or: [
        { student_id: student._id, course_id: courseId },
        { studentId: student._id, courseId: courseId }
      ]
    });

    if (existingEnrollment) {
      console.log('⚠️  Already enrolled');
      return NextResponse.json(
        { success: false, message: 'Already enrolled in this course' },
        { status: 400 }
      );
    }

    // Create enrollment - use both naming conventions for compatibility
    console.log('🔨 Creating enrollment with:', {
      student_id: student._id.toString(),
      course_id: courseId
    });
    
    const enrollment = await Enrollment.create({
      student_id: new mongoose.Types.ObjectId(student._id),
      studentId: new mongoose.Types.ObjectId(student._id),
      course_id: new mongoose.Types.ObjectId(courseId),
      courseId: new mongoose.Types.ObjectId(courseId),
      progress: 0,
      status: 'active',
      enrolled_at: new Date(),
      enrollmentDate: new Date(),
      completedLectures: [],
      certificateIssued: false
    });

    console.log('✅ Enrollment created successfully!');
    console.log('Enrollment ID:', enrollment._id.toString());
    console.log('Student ID:', enrollment.student_id?.toString());
    console.log('Course ID:', enrollment.course_id?.toString());

    return NextResponse.json({
      success: true,
      message: 'Successfully enrolled in course',
      data: {
        enrollmentId: enrollment._id,
        courseId: courseId,
        studentId: student._id
      }
    });

  } catch (error: any) {
    console.error('❌ Enrollment error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: error.message || 'Failed to enroll in course' 
      },
      { status: 500 }
    );
  }
}

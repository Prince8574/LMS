import { NextRequest, NextResponse } from 'next/server';
import { StudentController } from '@/lib/controllers/studentController';

// POST /api/students/[id]/enroll
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  console.log('🚀 Enrollment API called');
  console.log('📦 Raw params:', params);
  console.log('🔗 Request URL:', request.url);
  
  try {
    // Get student ID from params
    const studentId = params?.id;
    console.log('👤 Student ID from params:', studentId);
    
    if (!studentId) {
      console.error('❌ Student ID is missing from params');
      return NextResponse.json(
        { success: false, error: 'Student ID is required in URL' },
        { status: 400 }
      );
    }

    // Parse request body
    let body;
    try {
      body = await request.json();
      console.log('📝 Request body:', body);
    } catch (parseError) {
      console.error('❌ Failed to parse request body:', parseError);
      return NextResponse.json(
        { success: false, error: 'Invalid request body' },
        { status: 400 }
      );
    }
    
    const courseId = body?.course_id;
    console.log('📚 Course ID from body:', courseId);
    
    if (!courseId) {
      console.error('❌ Course ID is missing from body');
      return NextResponse.json(
        { success: false, error: 'Course ID is required in request body' },
        { status: 400 }
      );
    }

    // Log before calling controller
    console.log('✅ Calling enrollInCourse with:', {
      studentId,
      courseId,
      studentIdType: typeof studentId,
      courseIdType: typeof courseId
    });

    // Call controller
    const result = await StudentController.enrollInCourse(studentId, courseId);

    console.log('✅ Enrollment successful:', result);
    
    return NextResponse.json({
      success: true,
      enrollment: result,
      message: 'Student enrolled successfully'
    });
    
  } catch (error: any) {
    console.error('❌ Error enrolling student:', error);
    console.error('❌ Error stack:', error.stack);
    
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to enroll student',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: error.statusCode || 500 }
    );
  }
}

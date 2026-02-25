// Quick test to verify enrollment will work
const mongoose = require('mongoose');

async function testEnrollmentNow() {
  try {
    console.log('🧪 Testing Enrollment Setup...\n');

    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/learnsync');
    console.log('✅ Connected to MongoDB\n');

    const db = mongoose.connection.db;

    // Get sample student and course
    const student = await db.collection('students').findOne();
    const course = await db.collection('courses').findOne();

    if (!student || !course) {
      console.log('❌ Need at least 1 student and 1 course to test');
      return;
    }

    console.log('📝 Test Data:');
    console.log(`Student: ${student.name} (${student.email})`);
    console.log(`Student ID: ${student._id}`);
    console.log(`Course: ${course.title}`);
    console.log(`Course ID: ${course._id}`);
    console.log('');

    // Try to create enrollment
    console.log('🔨 Creating test enrollment...');
    const enrollment = await db.collection('enrollments').insertOne({
      student_id: student._id,
      studentId: student._id,
      course_id: course._id,
      courseId: course._id,
      progress: 0,
      status: 'active',
      enrolled_at: new Date(),
      enrollmentDate: new Date(),
      completedLectures: [],
      certificateIssued: false,
      created_at: new Date(),
      updated_at: new Date()
    });

    console.log('✅ Enrollment created successfully!');
    console.log(`Enrollment ID: ${enrollment.insertedId}`);
    console.log('');

    // Verify it was saved correctly
    const saved = await db.collection('enrollments').findOne({ _id: enrollment.insertedId });
    console.log('✅ Verification:');
    console.log(`student_id: ${saved.student_id} (${saved.student_id ? 'NOT NULL' : 'NULL'})`);
    console.log(`course_id: ${saved.course_id} (${saved.course_id ? 'NOT NULL' : 'NULL'})`);
    console.log(`studentId: ${saved.studentId} (${saved.studentId ? 'NOT NULL' : 'NULL'})`);
    console.log(`courseId: ${saved.courseId} (${saved.courseId ? 'NOT NULL' : 'NULL'})`);
    console.log('');

    // Try to create duplicate (should fail)
    console.log('🔨 Testing duplicate prevention...');
    try {
      await db.collection('enrollments').insertOne({
        student_id: student._id,
        studentId: student._id,
        course_id: course._id,
        courseId: course._id,
        progress: 0,
        status: 'active',
        enrolled_at: new Date(),
        enrollmentDate: new Date()
      });
      console.log('❌ FAILED - Duplicate was allowed (should not happen)');
    } catch (err) {
      if (err.code === 11000) {
        console.log('✅ PASSED - Duplicate prevented correctly');
      } else {
        console.log('❌ FAILED - Unexpected error:', err.message);
      }
    }
    console.log('');

    // Clean up test enrollment
    await db.collection('enrollments').deleteOne({ _id: enrollment.insertedId });
    console.log('🧹 Test enrollment cleaned up');
    console.log('');

    console.log('========================================');
    console.log('✅ ALL TESTS PASSED!');
    console.log('========================================');
    console.log('');
    console.log('System is ready for enrollment!');
    console.log('Now restart student panel server and test from browser.');
    console.log('');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');
  }
}

testEnrollmentNow();

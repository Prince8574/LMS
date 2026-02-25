// Test enrollment after fixing indexes
const mongoose = require('mongoose');

async function testEnrollment() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/learnsync');
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    
    // Get a student and course
    const students = await db.collection('students').find().limit(1).toArray();
    const courses = await db.collection('courses').find().limit(1).toArray();

    if (students.length === 0 || courses.length === 0) {
      console.log('❌ No students or courses found. Please create some first.');
      return;
    }

    const studentId = students[0]._id;
    const courseId = courses[0]._id;

    console.log('\n📝 Test Data:');
    console.log('Student ID:', studentId.toString());
    console.log('Student Name:', students[0].name);
    console.log('Course ID:', courseId.toString());
    console.log('Course Title:', courses[0].title);

    // Check existing enrollment
    const existing = await db.collection('enrollments').findOne({
      student_id: studentId,
      course_id: courseId
    });

    if (existing) {
      console.log('\n⚠️  Enrollment already exists. Deleting it for test...');
      await db.collection('enrollments').deleteOne({ _id: existing._id });
    }

    // Try to create enrollment
    console.log('\n🔨 Creating enrollment...');
    const enrollment = await db.collection('enrollments').insertOne({
      student_id: studentId,
      course_id: courseId,
      progress: 0,
      status: 'active',
      enrolled_at: new Date(),
      created_at: new Date(),
      updated_at: new Date()
    });

    console.log('✅ Enrollment created successfully!');
    console.log('Enrollment ID:', enrollment.insertedId.toString());

    // Try to create duplicate (should fail gracefully)
    console.log('\n🔨 Trying to create duplicate enrollment...');
    try {
      await db.collection('enrollments').insertOne({
        student_id: studentId,
        course_id: courseId,
        progress: 0,
        status: 'active',
        enrolled_at: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      });
      console.log('⚠️  Duplicate created (this should not happen)');
    } catch (err) {
      console.log('✅ Duplicate prevented (expected behavior)');
    }

    // Verify enrollment
    const allEnrollments = await db.collection('enrollments').find({
      student_id: studentId,
      course_id: courseId
    }).toArray();

    console.log('\n📊 Total enrollments for this student-course pair:', allEnrollments.length);
    console.log('Expected: 1');
    
    if (allEnrollments.length === 1) {
      console.log('✅ Test PASSED!');
    } else {
      console.log('❌ Test FAILED - Multiple enrollments found');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Disconnected from MongoDB');
  }
}

testEnrollment();

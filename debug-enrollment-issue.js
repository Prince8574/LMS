// Debug enrollment issue
const mongoose = require('mongoose');

async function debugEnrollment() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/learnsync');
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    
    // Get a student and course
    const students = await db.collection('students').find().limit(1).toArray();
    const courses = await db.collection('courses').find().limit(1).toArray();

    if (students.length === 0 || courses.length === 0) {
      console.log('❌ No students or courses found');
      return;
    }

    const studentId = students[0]._id;
    const courseId = courses[0]._id;

    console.log('\n📝 Test Data:');
    console.log('Student ID:', studentId);
    console.log('Student ID type:', typeof studentId);
    console.log('Student ID toString:', studentId.toString());
    console.log('Course ID:', courseId);
    console.log('Course ID type:', typeof courseId);
    console.log('Course ID toString:', courseId.toString());

    // Check existing enrollments
    console.log('\n🔍 Checking existing enrollments...');
    const allEnrollments = await db.collection('enrollments').find({}).toArray();
    console.log('Total enrollments:', allEnrollments.length);
    
    if (allEnrollments.length > 0) {
      console.log('\n📋 Sample enrollment:');
      console.log(JSON.stringify(allEnrollments[0], null, 2));
    }

    // Check for null enrollments
    const nullEnrollments = await db.collection('enrollments').find({
      $or: [
        { student_id: null },
        { course_id: null },
        { student_id: { $exists: false } },
        { course_id: { $exists: false } }
      ]
    }).toArray();

    console.log('\n⚠️  Enrollments with null/missing values:', nullEnrollments.length);
    if (nullEnrollments.length > 0) {
      console.log('Deleting them...');
      const result = await db.collection('enrollments').deleteMany({
        $or: [
          { student_id: null },
          { course_id: null },
          { student_id: { $exists: false } },
          { course_id: { $exists: false } }
        ]
      });
      console.log('✅ Deleted', result.deletedCount, 'invalid enrollments');
    }

    // Try to create enrollment directly
    console.log('\n🔨 Attempting to create enrollment...');
    
    // First check if already exists
    const existing = await db.collection('enrollments').findOne({
      student_id: studentId,
      course_id: courseId
    });

    if (existing) {
      console.log('⚠️  Enrollment already exists, deleting for test...');
      await db.collection('enrollments').deleteOne({ _id: existing._id });
    }

    // Create new enrollment
    const newEnrollment = {
      student_id: studentId,
      course_id: courseId,
      progress: 0,
      status: 'active',
      enrolled_at: new Date(),
      created_at: new Date(),
      updated_at: new Date()
    };

    console.log('Creating with data:', {
      student_id: newEnrollment.student_id.toString(),
      course_id: newEnrollment.course_id.toString(),
      progress: newEnrollment.progress,
      status: newEnrollment.status
    });

    const result = await db.collection('enrollments').insertOne(newEnrollment);
    console.log('✅ Enrollment created successfully!');
    console.log('Enrollment ID:', result.insertedId);

    // Verify
    const created = await db.collection('enrollments').findOne({ _id: result.insertedId });
    console.log('\n✅ Verification:');
    console.log('student_id:', created.student_id);
    console.log('course_id:', created.course_id);
    console.log('student_id is null?', created.student_id === null);
    console.log('course_id is null?', created.course_id === null);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Disconnected from MongoDB');
  }
}

debugEnrollment();

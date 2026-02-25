// Create enrollment for Nimisha
require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

async function createEnrollment() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to MongoDB\n');

    // Get Nimisha's student record
    const Student = mongoose.model('Student', new mongoose.Schema({}, { strict: false }));
    const nimisha = await Student.findOne({ name: /nimisha/i }).lean();
    
    if (!nimisha) {
      console.log('❌ Nimisha not found');
      process.exit(1);
    }
    
    console.log('Found Nimisha:');
    console.log(`  _id: ${nimisha._id}`);
    console.log(`  name: ${nimisha.name}`);
    console.log(`  email: ${nimisha.email}\n`);

    // Get a course
    const Course = mongoose.model('Course', new mongoose.Schema({}, { strict: false }));
    const course = await Course.findOne({ status: 'published' }).lean();
    
    if (!course) {
      console.log('❌ No published course found');
      process.exit(1);
    }
    
    console.log('Found Course:');
    console.log(`  _id: ${course._id}`);
    console.log(`  title: ${course.title}\n`);

    // Check if already enrolled
    const Enrollment = mongoose.model('Enrollment', new mongoose.Schema({}, { strict: false }));
    const existing = await Enrollment.findOne({
      $or: [
        { studentId: nimisha._id, courseId: course._id },
        { student_id: nimisha._id, course_id: course._id }
      ]
    });
    
    if (existing) {
      console.log('⚠️  Nimisha is already enrolled in this course');
      console.log(`  Enrollment ID: ${existing._id}`);
      process.exit(0);
    }

    // Create enrollment with BOTH field formats for compatibility
    const enrollment = await Enrollment.create({
      // Student panel format
      studentId: nimisha._id,
      courseId: course._id,
      enrollmentDate: new Date(),
      // Admin panel format
      student_id: nimisha._id,
      course_id: course._id,
      enrolled_at: new Date(),
      // Common fields
      progress: 0,
      status: 'active',
      completedLectures: [],
      certificateIssued: false
    });

    console.log('✓ Enrollment created successfully!');
    console.log(`  Enrollment ID: ${enrollment._id}`);
    console.log(`  Student: ${nimisha.name}`);
    console.log(`  Course: ${course.title}`);
    console.log(`  Progress: 0%`);
    console.log(`  Status: active\n`);

    // Verify enrollment
    const verify = await Enrollment.findById(enrollment._id).lean();
    console.log('Verification:');
    console.log(`  studentId: ${verify.studentId}`);
    console.log(`  student_id: ${verify.student_id}`);
    console.log(`  courseId: ${verify.courseId}`);
    console.log(`  course_id: ${verify.course_id}`);

    await mongoose.disconnect();
    console.log('\n✓ Disconnected from MongoDB');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

createEnrollment();

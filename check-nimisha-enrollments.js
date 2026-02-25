// Check Nimisha's enrollments in database
require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

async function checkEnrollments() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to MongoDB\n');

    // Get all students named Nimisha
    const Student = mongoose.model('Student', new mongoose.Schema({}, { strict: false }));
    const students = await Student.find({ name: /nimisha/i }).lean();
    
    console.log('=== STUDENTS NAMED NIMISHA ===');
    console.log(`Found ${students.length} student(s)\n`);
    
    students.forEach((student, index) => {
      console.log(`Student ${index + 1}:`);
      console.log(`  _id: ${student._id}`);
      console.log(`  name: ${student.name}`);
      console.log(`  email: ${student.email}`);
      console.log(`  userId: ${student.userId}`);
      console.log(`  user_id: ${student.user_id}`);
      console.log('');
    });

    // Get all enrollments
    const Enrollment = mongoose.model('Enrollment', new mongoose.Schema({}, { strict: false }));
    const allEnrollments = await Enrollment.find().lean();
    
    console.log('=== ALL ENROLLMENTS IN DATABASE ===');
    console.log(`Total enrollments: ${allEnrollments.length}\n`);
    
    allEnrollments.forEach((enrollment, index) => {
      console.log(`Enrollment ${index + 1}:`);
      console.log(`  _id: ${enrollment._id}`);
      console.log(`  studentId: ${enrollment.studentId}`);
      console.log(`  student_id: ${enrollment.student_id}`);
      console.log(`  courseId: ${enrollment.courseId}`);
      console.log(`  course_id: ${enrollment.course_id}`);
      console.log(`  progress: ${enrollment.progress}`);
      console.log(`  status: ${enrollment.status}`);
      console.log(`  enrollmentDate: ${enrollment.enrollmentDate}`);
      console.log(`  enrolled_at: ${enrollment.enrolled_at}`);
      console.log('');
    });

    // Check enrollments for each Nimisha student
    for (const student of students) {
      console.log(`=== ENROLLMENTS FOR ${student.name} (${student._id}) ===`);
      
      const enrollments = await Enrollment.find({
        $or: [
          { studentId: student._id },
          { student_id: student._id }
        ]
      }).lean();
      
      console.log(`Found ${enrollments.length} enrollment(s)\n`);
      
      if (enrollments.length > 0) {
        enrollments.forEach((enrollment, index) => {
          console.log(`  Enrollment ${index + 1}:`);
          console.log(`    Course ID: ${enrollment.courseId || enrollment.course_id}`);
          console.log(`    Progress: ${enrollment.progress}%`);
          console.log(`    Status: ${enrollment.status}`);
          console.log('');
        });
      }
    }

    // Get all courses
    const Course = mongoose.model('Course', new mongoose.Schema({}, { strict: false }));
    const courses = await Course.find().lean();
    
    console.log('=== ALL COURSES ===');
    console.log(`Total courses: ${courses.length}\n`);
    
    courses.forEach((course, index) => {
      console.log(`Course ${index + 1}:`);
      console.log(`  _id: ${course._id}`);
      console.log(`  title: ${course.title}`);
      console.log(`  status: ${course.status}`);
      console.log('');
    });

    await mongoose.disconnect();
    console.log('✓ Disconnected from MongoDB');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkEnrollments();

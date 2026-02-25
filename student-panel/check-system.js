const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://localhost:27017/learnsync';

async function checkSystem() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB Connected\n');

    // Check Users
    const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
    const userCount = await User.countDocuments();
    const studentUsers = await User.countDocuments({ role: 'student' });
    console.log('👥 Users:');
    console.log(`   Total: ${userCount}`);
    console.log(`   Students: ${studentUsers}\n`);

    // Check Students
    const Student = mongoose.model('Student', new mongoose.Schema({}, { strict: false }));
    const studentCount = await Student.countDocuments();
    const activeStudents = await Student.countDocuments({ status: 'active' });
    console.log('🎓 Students:');
    console.log(`   Total: ${studentCount}`);
    console.log(`   Active: ${activeStudents}\n`);

    // Check Courses
    const Course = mongoose.model('Course', new mongoose.Schema({}, { strict: false }));
    const courseCount = await Course.countDocuments();
    const publishedCourses = await Course.countDocuments({ status: 'published' });
    console.log('📚 Courses:');
    console.log(`   Total: ${courseCount}`);
    console.log(`   Published: ${publishedCourses}\n`);

    // Check Enrollments
    const Enrollment = mongoose.model('Enrollment', new mongoose.Schema({}, { strict: false }));
    const enrollmentCount = await Enrollment.countDocuments();
    console.log('📝 Enrollments:');
    console.log(`   Total: ${enrollmentCount}\n`);

    // Check Test Student
    const testUser = await User.findOne({ email: 'student@example.com' });
    if (testUser) {
      const testStudent = await Student.findOne({ userId: testUser._id });
      console.log('🧪 Test Student:');
      console.log(`   ✅ Email: ${testUser.email}`);
      console.log(`   ✅ Name: ${testUser.name}`);
      console.log(`   ✅ Role: ${testUser.role}`);
      if (testStudent) {
        console.log(`   ✅ Student ID: ${testStudent.studentId}`);
        console.log(`   ✅ Status: ${testStudent.status}`);
      } else {
        console.log('   ❌ Student profile not found!');
      }
    } else {
      console.log('❌ Test student not found!');
    }

    console.log('\n' + '='.repeat(50));
    console.log('🎉 System Check Complete!');
    console.log('='.repeat(50));
    console.log('\n📍 Student Panel: http://localhost:3006');
    console.log('🔐 Login: student@example.com / password123\n');

    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error:', error.message);
    await mongoose.disconnect();
  }
}

checkSystem();

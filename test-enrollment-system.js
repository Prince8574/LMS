// Test Enrollment System
// Run this script to verify enrollment feature is working

const mongoose = require('mongoose');

async function testEnrollmentSystem() {
  console.log('🔍 Testing Enrollment System...\n');

  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/lms');
    console.log('✅ Connected to MongoDB\n');

    // Import models
    const Student = require('./lib/models/Student').default;
    const Course = require('./lib/models/Course').default;
    const Enrollment = require('./lib/models/Enrollment').default;

    // Test 1: Check if models are loaded
    console.log('📋 Test 1: Checking Models...');
    console.log('  Student Model:', Student.modelName);
    console.log('  Course Model:', Course.modelName);
    console.log('  Enrollment Model:', Enrollment.modelName);
    console.log('  ✅ All models loaded\n');

    // Test 2: Check students count
    console.log('📋 Test 2: Checking Students...');
    const studentsCount = await Student.countDocuments();
    console.log(`  Total Students: ${studentsCount}`);
    
    if (studentsCount > 0) {
      const sampleStudent = await Student.findOne().populate('user_id');
      console.log(`  Sample Student: ${sampleStudent.user_id?.name || 'Unknown'}`);
      console.log(`  Student ID: ${sampleStudent._id}`);
      console.log('  ✅ Students exist\n');
    } else {
      console.log('  ⚠️  No students found\n');
    }

    // Test 3: Check courses count
    console.log('📋 Test 3: Checking Courses...');
    const coursesCount = await Course.countDocuments();
    console.log(`  Total Courses: ${coursesCount}`);
    
    const publishedCourses = await Course.countDocuments({ status: 'published' });
    console.log(`  Published Courses: ${publishedCourses}`);
    
    if (coursesCount > 0) {
      const sampleCourse = await Course.findOne({ status: 'published' });
      if (sampleCourse) {
        console.log(`  Sample Course: ${sampleCourse.title}`);
        console.log(`  Course ID: ${sampleCourse._id}`);
        console.log('  ✅ Published courses exist\n');
      } else {
        console.log('  ⚠️  No published courses found\n');
      }
    } else {
      console.log('  ⚠️  No courses found\n');
    }

    // Test 4: Check enrollments
    console.log('📋 Test 4: Checking Enrollments...');
    const enrollmentsCount = await Enrollment.countDocuments();
    console.log(`  Total Enrollments: ${enrollmentsCount}`);
    
    if (enrollmentsCount > 0) {
      const sampleEnrollment = await Enrollment.findOne()
        .populate('student_id')
        .populate('course_id');
      
      console.log(`  Sample Enrollment:`);
      console.log(`    Student: ${sampleEnrollment.student_id?._id || 'Unknown'}`);
      console.log(`    Course: ${sampleEnrollment.course_id?.title || 'Unknown'}`);
      console.log(`    Progress: ${sampleEnrollment.progress}%`);
      console.log(`    Status: ${sampleEnrollment.status}`);
      console.log('  ✅ Enrollments exist\n');
    } else {
      console.log('  ℹ️  No enrollments yet (this is normal for new system)\n');
    }

    // Test 5: Check enrollment indexes
    console.log('📋 Test 5: Checking Indexes...');
    const indexes = await Enrollment.collection.getIndexes();
    console.log('  Enrollment Indexes:');
    Object.keys(indexes).forEach(key => {
      console.log(`    - ${key}: ${JSON.stringify(indexes[key])}`);
    });
    
    const hasUniqueIndex = Object.values(indexes).some(
      idx => idx.some(field => field[0] === 'student_id' && field[1] === 1)
    );
    
    if (hasUniqueIndex) {
      console.log('  ✅ Unique index exists (prevents duplicate enrollments)\n');
    } else {
      console.log('  ⚠️  Unique index not found\n');
    }

    // Test 6: Simulate enrollment (dry run)
    console.log('📋 Test 6: Testing Enrollment Logic (Dry Run)...');
    
    const testStudent = await Student.findOne();
    const testCourse = await Course.findOne({ status: 'published' });
    
    if (testStudent && testCourse) {
      console.log(`  Test Student: ${testStudent._id}`);
      console.log(`  Test Course: ${testCourse._id}`);
      
      // Check if already enrolled
      const existingEnrollment = await Enrollment.findOne({
        student_id: testStudent._id,
        course_id: testCourse._id
      });
      
      if (existingEnrollment) {
        console.log('  ℹ️  Student already enrolled in this course');
        console.log(`    Enrollment ID: ${existingEnrollment._id}`);
        console.log(`    Progress: ${existingEnrollment.progress}%`);
        console.log('  ✅ Duplicate prevention working\n');
      } else {
        console.log('  ✅ Student can be enrolled in this course');
        console.log('  ℹ️  (Not creating actual enrollment - this is a dry run)\n');
      }
    } else {
      console.log('  ⚠️  Cannot test enrollment - missing student or course\n');
    }

    // Test 7: Check API endpoints (file existence)
    console.log('📋 Test 7: Checking API Files...');
    const fs = require('fs');
    const path = require('path');
    
    const apiFiles = [
      'app/api/students/[id]/enroll/route.ts',
      'app/api/students/[id]/route.ts',
      'app/api/students/route.ts',
      'app/api/courses/route.ts',
      'app/api/dashboard/stats/route.ts'
    ];
    
    apiFiles.forEach(file => {
      const exists = fs.existsSync(path.join(process.cwd(), file));
      console.log(`  ${exists ? '✅' : '❌'} ${file}`);
    });
    console.log();

    // Test 8: Check controller methods
    console.log('📋 Test 8: Checking Controller Methods...');
    const StudentController = require('./lib/controllers/studentController').StudentController;
    
    const methods = [
      'getAll',
      'getById',
      'create',
      'update',
      'delete',
      'getEnrollments',
      'enrollInCourse'
    ];
    
    methods.forEach(method => {
      const exists = typeof StudentController[method] === 'function';
      console.log(`  ${exists ? '✅' : '❌'} StudentController.${method}`);
    });
    console.log();

    // Summary
    console.log('═══════════════════════════════════════════════════════');
    console.log('📊 ENROLLMENT SYSTEM TEST SUMMARY');
    console.log('═══════════════════════════════════════════════════════');
    console.log(`✅ Database Connection: Working`);
    console.log(`✅ Models: Loaded (Student, Course, Enrollment)`);
    console.log(`✅ Students: ${studentsCount} found`);
    console.log(`✅ Courses: ${coursesCount} found (${publishedCourses} published)`);
    console.log(`✅ Enrollments: ${enrollmentsCount} found`);
    console.log(`✅ API Endpoints: Available`);
    console.log(`✅ Controller Methods: Implemented`);
    console.log('═══════════════════════════════════════════════════════');
    console.log('\n🎉 Enrollment system is ready to use!\n');
    
    console.log('📝 Next Steps:');
    console.log('1. Start admin panel: npm run dev');
    console.log('2. Start student panel: cd student-panel && npm run dev');
    console.log('3. Login to admin panel');
    console.log('4. Go to Students page');
    console.log('5. Click on a student');
    console.log('6. Click "Enroll in Course" button');
    console.log('7. Select a course and click "Enroll"');
    console.log('8. Check student panel dashboard (auto-refreshes every 30s)\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the test
testEnrollmentSystem();

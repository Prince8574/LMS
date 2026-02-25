const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://localhost:27017/learnsync';

async function publishCourses() {
  try {
    console.log('🔌 Connecting to MongoDB...\n');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB Connected\n');

    const Course = mongoose.model('Course', new mongoose.Schema({}, { strict: false }));

    // Get all courses
    const allCourses = await Course.find({});
    console.log(`📚 Total Courses: ${allCourses.length}\n`);

    if (allCourses.length === 0) {
      console.log('❌ No courses found in database!');
      console.log('📝 Please create courses in admin panel first.\n');
      await mongoose.disconnect();
      return;
    }

    // Show course details
    console.log('📋 Course Details:\n');
    allCourses.forEach((course, index) => {
      console.log(`${index + 1}. ${course.title}`);
      console.log(`   Status: ${course.status}`);
      console.log(`   Category: ${course.category || 'N/A'}`);
      console.log(`   Instructor: ${course.instructor || 'N/A'}`);
      console.log(`   Difficulty: ${course.difficulty || 'N/A'}`);
      console.log('');
    });

    // Count by status
    const draftCount = allCourses.filter(c => c.status === 'draft').length;
    const publishedCount = allCourses.filter(c => c.status === 'published').length;
    const archivedCount = allCourses.filter(c => c.status === 'archived').length;

    console.log('📊 Status Summary:');
    console.log(`   Draft: ${draftCount}`);
    console.log(`   Published: ${publishedCount}`);
    console.log(`   Archived: ${archivedCount}\n`);

    // Publish all draft courses
    if (draftCount > 0) {
      console.log('🚀 Publishing all draft courses...\n');
      const result = await Course.updateMany(
        { status: 'draft' },
        { $set: { status: 'published' } }
      );
      console.log(`✅ Published ${result.modifiedCount} courses!\n`);
    } else {
      console.log('✅ All courses are already published!\n');
    }

    // Show final status
    const finalPublished = await Course.countDocuments({ status: 'published' });
    console.log('==================================================');
    console.log(`🎉 Total Published Courses: ${finalPublished}`);
    console.log('==================================================\n');
    console.log('📍 Now check student panel: http://localhost:3006/courses\n');

    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

publishCourses();

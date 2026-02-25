const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://localhost:27017/learnsync';

async function checkAdminData() {
  try {
    console.log('🔌 Connecting to MongoDB...\n');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB Connected\n');

    // Check Courses
    const Course = mongoose.model('Course', new mongoose.Schema({}, { strict: false }));
    const courses = await Course.find({});
    
    console.log('📚 COURSES IN ADMIN PANEL:');
    console.log('='.repeat(50));
    console.log(`Total: ${courses.length}\n`);
    
    courses.forEach((course, index) => {
      console.log(`${index + 1}. ${course.title}`);
      console.log(`   ID: ${course._id}`);
      console.log(`   Status: ${course.status}`);
      console.log(`   Category: ${course.category || 'N/A'}`);
      console.log(`   Instructor: ${course.instructor || 'N/A'}`);
      console.log(`   Difficulty: ${course.difficulty || 'N/A'}`);
      console.log(`   Duration: ${course.duration || 'N/A'}`);
      console.log(`   Thumbnail: ${course.thumbnail || 'N/A'}`);
      console.log(`   Enrolled: ${course.enrolledStudents || 0}`);
      console.log(`   Modules: ${course.modules?.length || 0}`);
      console.log('');
    });

    // Check Media
    const Media = mongoose.model('Media', new mongoose.Schema({}, { strict: false }));
    const media = await Media.find({});
    
    console.log('🎬 MEDIA IN ADMIN PANEL:');
    console.log('='.repeat(50));
    console.log(`Total: ${media.length}\n`);
    
    if (media.length > 0) {
      media.forEach((item, index) => {
        console.log(`${index + 1}. ${item.title || item.filename}`);
        console.log(`   ID: ${item._id}`);
        console.log(`   Type: ${item.type || 'N/A'}`);
        console.log(`   URL: ${item.url || 'N/A'}`);
        console.log(`   Size: ${item.size || 'N/A'}`);
        console.log('');
      });
    } else {
      console.log('   No media files found\n');
    }

    // Summary
    console.log('📊 SUMMARY:');
    console.log('='.repeat(50));
    console.log(`Courses: ${courses.length}`);
    console.log(`  - Draft: ${courses.filter(c => c.status === 'draft').length}`);
    console.log(`  - Published: ${courses.filter(c => c.status === 'published').length}`);
    console.log(`  - Archived: ${courses.filter(c => c.status === 'archived').length}`);
    console.log(`Media: ${media.length}\n`);

    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkAdminData();

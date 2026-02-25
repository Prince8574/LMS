// Check and fix enrollment indexes
const mongoose = require('mongoose');

async function checkAndFixIndexes() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/learnsync');
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const collection = db.collection('enrollments');

    // Get all indexes
    console.log('\n📋 Current Indexes:');
    const indexes = await collection.indexes();
    indexes.forEach(index => {
      console.log(JSON.stringify(index, null, 2));
    });

    // Drop the problematic unique index if it exists
    console.log('\n🔧 Dropping problematic indexes...');
    try {
      await collection.dropIndex('student_id_1_course_id_1');
      console.log('✅ Dropped student_id_1_course_id_1 index');
    } catch (err) {
      console.log('ℹ️  Index student_id_1_course_id_1 does not exist or already dropped');
    }

    try {
      await collection.dropIndex('studentId_1_courseId_1');
      console.log('✅ Dropped studentId_1_courseId_1 index');
    } catch (err) {
      console.log('ℹ️  Index studentId_1_courseId_1 does not exist or already dropped');
    }

    // Create a compound index that allows duplicates but is useful for queries
    console.log('\n🔨 Creating new non-unique indexes...');
    await collection.createIndex({ student_id: 1, course_id: 1 }, { unique: false, sparse: true });
    console.log('✅ Created non-unique index on student_id and course_id');

    // Show final indexes
    console.log('\n📋 Final Indexes:');
    const finalIndexes = await collection.indexes();
    finalIndexes.forEach(index => {
      console.log(JSON.stringify(index, null, 2));
    });

    console.log('\n✅ Index fix complete!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Disconnected from MongoDB');
  }
}

checkAndFixIndexes();

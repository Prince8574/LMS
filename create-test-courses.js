const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true },
  instructor: { type: String, required: true },
  description: { type: String, required: true },
  modules: [{ type: Object }],
  status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
  enrolledStudents: { type: Number, default: 0 },
  completionRate: { type: Number, default: 0 },
  duration: String,
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'] },
  tags: [String],
  thumbnail: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Course = mongoose.models.Course || mongoose.model('Course', courseSchema);

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

async function createTestCourses() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find or create admin user
    let admin = await User.findOne({ email: 'admin@example.com' });
    
    if (!admin) {
      console.log('❌ Admin user not found. Please login first to create admin user.');
      process.exit(1);
    }

    console.log('👤 Admin user found:', admin.email);

    // Delete existing test courses
    await Course.deleteMany({ createdBy: admin._id });
    console.log('🗑️  Deleted existing courses');

    // Create test courses
    const testCourses = [
      {
        title: 'Introduction to Web Development',
        category: 'Technology',
        instructor: 'John Doe',
        description: 'Learn the fundamentals of web development including HTML, CSS, and JavaScript. Perfect for beginners who want to start their journey in web development.',
        modules: [
          {
            id: '1',
            title: 'HTML Basics',
            type: 'video',
            content: 'Introduction to HTML tags and structure',
            duration: 45,
            order: 1
          },
          {
            id: '2',
            title: 'CSS Styling',
            type: 'video',
            content: 'Learn how to style your web pages',
            duration: 60,
            order: 2
          },
          {
            id: '3',
            title: 'JavaScript Fundamentals',
            type: 'video',
            content: 'Introduction to JavaScript programming',
            duration: 90,
            order: 3
          }
        ],
        status: 'published',
        enrolledStudents: 45,
        completionRate: 78,
        duration: '8 weeks',
        difficulty: 'beginner',
        tags: ['HTML', 'CSS', 'JavaScript', 'Web Development'],
        thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800',
        createdBy: admin._id
      },
      {
        title: 'Advanced React Development',
        category: 'Technology',
        instructor: 'Jane Smith',
        description: 'Master React.js with advanced concepts including hooks, context API, and performance optimization. Build production-ready applications.',
        modules: [
          {
            id: '1',
            title: 'React Hooks Deep Dive',
            type: 'video',
            content: 'Understanding useState, useEffect, and custom hooks',
            duration: 120,
            order: 1
          },
          {
            id: '2',
            title: 'Context API & State Management',
            type: 'video',
            content: 'Managing global state in React applications',
            duration: 90,
            order: 2
          }
        ],
        status: 'published',
        enrolledStudents: 32,
        completionRate: 65,
        duration: '6 weeks',
        difficulty: 'advanced',
        tags: ['React', 'JavaScript', 'Frontend', 'Hooks'],
        thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800',
        createdBy: admin._id
      },
      {
        title: 'Data Science with Python',
        category: 'Science',
        instructor: 'Dr. Sarah Johnson',
        description: 'Comprehensive course on data science using Python. Learn pandas, numpy, matplotlib, and machine learning basics.',
        modules: [
          {
            id: '1',
            title: 'Python for Data Science',
            type: 'video',
            content: 'Introduction to Python libraries for data science',
            duration: 75,
            order: 1
          },
          {
            id: '2',
            title: 'Data Visualization',
            type: 'video',
            content: 'Creating charts and graphs with matplotlib',
            duration: 60,
            order: 2
          },
          {
            id: '3',
            title: 'Machine Learning Basics',
            type: 'video',
            content: 'Introduction to ML algorithms',
            duration: 120,
            order: 3
          }
        ],
        status: 'published',
        enrolledStudents: 28,
        completionRate: 72,
        duration: '10 weeks',
        difficulty: 'intermediate',
        tags: ['Python', 'Data Science', 'Machine Learning', 'Analytics'],
        thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800',
        createdBy: admin._id
      },
      {
        title: 'Digital Marketing Fundamentals',
        category: 'Business',
        instructor: 'Mike Wilson',
        description: 'Learn the essentials of digital marketing including SEO, social media marketing, and content strategy.',
        modules: [
          {
            id: '1',
            title: 'SEO Basics',
            type: 'video',
            content: 'Search engine optimization fundamentals',
            duration: 50,
            order: 1
          },
          {
            id: '2',
            title: 'Social Media Strategy',
            type: 'video',
            content: 'Building effective social media campaigns',
            duration: 45,
            order: 2
          }
        ],
        status: 'draft',
        enrolledStudents: 0,
        completionRate: 0,
        duration: '4 weeks',
        difficulty: 'beginner',
        tags: ['Marketing', 'SEO', 'Social Media', 'Business'],
        thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800',
        createdBy: admin._id
      },
      {
        title: 'Mathematics for Engineers',
        category: 'Mathematics',
        instructor: 'Prof. Robert Chen',
        description: 'Advanced mathematics course covering calculus, linear algebra, and differential equations for engineering students.',
        modules: [
          {
            id: '1',
            title: 'Calculus Review',
            type: 'video',
            content: 'Derivatives and integrals',
            duration: 90,
            order: 1
          },
          {
            id: '2',
            title: 'Linear Algebra',
            type: 'video',
            content: 'Matrices and vector spaces',
            duration: 100,
            order: 2
          },
          {
            id: '3',
            title: 'Differential Equations',
            type: 'video',
            content: 'Solving ODEs and PDEs',
            duration: 110,
            order: 3
          }
        ],
        status: 'published',
        enrolledStudents: 18,
        completionRate: 55,
        duration: '12 weeks',
        difficulty: 'advanced',
        tags: ['Mathematics', 'Calculus', 'Engineering', 'Linear Algebra'],
        thumbnail: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800',
        createdBy: admin._id
      }
    ];

    console.log('📚 Creating test courses...');
    
    for (const courseData of testCourses) {
      const course = new Course(courseData);
      await course.save();
      console.log(`✅ Created: ${course.title}`);
    }

    console.log('\n🎉 Successfully created all test courses!');
    console.log(`📊 Total courses: ${testCourses.length}`);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('👋 Disconnected from MongoDB');
  }
}

createTestCourses();

// Test enrollment API directly
const fetch = require('node-fetch');

async function testEnrollmentAPI() {
  try {
    console.log('🧪 Testing Enrollment API...\n');

    // Test data
    const studentId = '699a54eabbf5353355bd6dc5'; // Replace with actual student ID
    const courseId = '699a338fc7cc9c0d8d1035a4'; // Replace with actual course ID

    console.log('📝 Test Data:');
    console.log('Student ID:', studentId);
    console.log('Course ID:', courseId);
    console.log('');

    // Make API call
    const url = `http://localhost:3005/api/students/${studentId}/enroll`;
    console.log('🔗 API URL:', url);
    console.log('');

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        course_id: courseId
      })
    });

    console.log('📊 Response Status:', response.status);
    console.log('');

    const data = await response.json();
    console.log('📦 Response Data:');
    console.log(JSON.stringify(data, null, 2));
    console.log('');

    if (data.success) {
      console.log('✅ TEST PASSED - Enrollment successful!');
    } else {
      console.log('❌ TEST FAILED - Error:', data.error);
    }

  } catch (error) {
    console.error('❌ Test Error:', error.message);
  }
}

// Run test
testEnrollmentAPI();

// Test if enrollment route exists and is accessible
const http = require('http');

async function testRoute() {
  console.log('🧪 Testing Student Panel Enrollment Route...\n');

  // First, check if server is running
  const options = {
    hostname: 'localhost',
    port: 3006,
    path: '/api/student/courses/test123/enroll',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer test-token'
    }
  };

  const req = http.request(options, (res) => {
    console.log('✅ Server is responding');
    console.log('Status Code:', res.statusCode);
    console.log('');

    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      console.log('Response:', data);
      console.log('');
      
      if (res.statusCode === 404) {
        console.log('❌ Route NOT FOUND - API route missing or not loaded');
        console.log('');
        console.log('Solutions:');
        console.log('1. Make sure file exists: student-panel/app/api/student/courses/[id]/enroll/route.ts');
        console.log('2. Restart the server: Ctrl+C then npm run dev');
        console.log('3. Clear .next folder: rmdir /s /q .next');
      } else if (res.statusCode === 401) {
        console.log('✅ Route EXISTS and is working (401 = auth required, which is expected)');
      } else {
        console.log('✅ Route EXISTS and responded with status:', res.statusCode);
      }
    });
  });

  req.on('error', (error) => {
    console.error('❌ Server is NOT running or not accessible');
    console.error('Error:', error.message);
    console.log('');
    console.log('Solution: Start the server with: npm run dev');
  });

  req.write(JSON.stringify({}));
  req.end();
}

testRoute();

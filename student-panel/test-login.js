const fetch = require('node-fetch');

async function testLogin() {
  try {
    console.log('🧪 Testing login API...\n');
    
    const response = await fetch('http://localhost:3006/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'student@example.com',
        password: 'password123',
      }),
    });

    const data = await response.json();
    
    console.log('📊 Response Status:', response.status);
    console.log('📦 Response Data:', JSON.stringify(data, null, 2));
    
    if (response.ok) {
      console.log('\n✅ Login successful!');
      console.log('🔑 Token:', data.data?.token ? 'Present' : 'Missing');
      console.log('👤 User:', data.data?.user ? 'Present' : 'Missing');
      console.log('🎓 Student:', data.data?.student ? 'Present' : 'Missing');
    } else {
      console.log('\n❌ Login failed!');
      console.log('Error:', data.message);
    }
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testLogin();

// Test script to simulate admin login and identify issues
const https = require('https');
const http = require('http');

async function testAdminLogin() {
  try {
    console.log('Testing admin login...');
    
    const postData = JSON.stringify({
      email: 'admin@africanuniformsingles.com',
      password: 'admin123'
    });
    
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/admin/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };
    
    const response = await new Promise((resolve, reject) => {
      const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: data,
            ok: res.statusCode >= 200 && res.statusCode < 300
          });
        });
      });
      
      req.on('error', reject);
      req.write(postData);
      req.end();
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);
    console.log('Response body:', response.body);
    
    if (response.ok) {
      console.log('✅ Admin login successful!');
      try {
        const data = JSON.parse(response.body);
        console.log('Token received:', data.token ? 'Yes' : 'No');
      } catch (e) {
        console.log('Response is not valid JSON');
      }
    } else {
      console.log('❌ Admin login failed!');
      console.log('Error details:', response.body);
    }

    
  } catch (error) {
    console.error('❌ Network or other error:', error.message);
    console.error('Full error:', error);
  }
}

// Run the test
testAdminLogin();
// Use built-in fetch (Node.js 18+) or import dynamically

async function testAdminAPI() {
  try {
    console.log('Testing admin login...');
    
    // Test admin login
    const loginResponse = await fetch('http://localhost:3000/api/admin/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@africanuniformsingles.com',
        password: 'admin123'
      })
    });
    
    const loginData = await loginResponse.json();
    console.log('Login response:', loginData);
    
    if (loginData.token) {
      console.log('\nTesting admin stats with token...');
      
      // Test admin stats
      const statsResponse = await fetch('http://localhost:3000/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${loginData.token}`
        }
      });
      
      const statsData = await statsResponse.json();
      console.log('Stats response:', statsData);
    } else {
      console.log('No token received from login');
    }
    
  } catch (error) {
    console.error('Error testing admin API:', error);
  }
}

testAdminAPI();
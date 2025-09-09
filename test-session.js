// Simple test to check if we can make authenticated requests
const fetch = require('node-fetch');

async function testSession() {
  try {
    // Test the feed API endpoint directly
    const response = await fetch('http://localhost:3000/api/feed?page=1&limit=10', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        // Note: This won't work without proper session cookies
        // but we can see what error we get
      }
    });
    
    const data = await response.text();
    console.log('Response status:', response.status);
    console.log('Response data:', data);
    
  } catch (error) {
    console.error('Error testing session:', error);
  }
}

testSession();
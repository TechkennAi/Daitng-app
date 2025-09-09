// Test script to generate and verify bcrypt hash for admin password
const bcrypt = require('bcryptjs');

async function testBcryptHash() {
  try {
    const password = 'admin123';
    
    // Generate a new hash
    console.log('Generating new bcrypt hash for "admin123"...');
    const newHash = await bcrypt.hash(password, 10);
    console.log('New hash:', newHash);
    
    // Test the new hash
    const isNewHashValid = await bcrypt.compare(password, newHash);
    console.log('New hash validation:', isNewHashValid ? '✅ Valid' : '❌ Invalid');
    
    // Test the current hash from the code
    const currentHash = '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';
    console.log('\nTesting current hash from code...');
    console.log('Current hash:', currentHash);
    
    const isCurrentHashValid = await bcrypt.compare(password, currentHash);
    console.log('Current hash validation:', isCurrentHashValid ? '✅ Valid' : '❌ Invalid');
    
    // Test with different passwords to make sure it fails correctly
    console.log('\nTesting with wrong password...');
    const isWrongPasswordValid = await bcrypt.compare('wrongpassword', newHash);
    console.log('Wrong password validation:', isWrongPasswordValid ? '❌ Should be invalid!' : '✅ Correctly invalid');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Full error:', error);
  }
}

// Run the test
testBcryptHash();
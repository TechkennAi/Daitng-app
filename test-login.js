const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function testLogin() {
  try {
    console.log('Testing login for test@example.com...');
    
    // Find user
    const user = await prisma.user.findUnique({
      where: { email: 'test@example.com' }
    });
    
    if (!user) {
      console.log('❌ User not found');
      return;
    }
    
    console.log('✅ User found:', {
      id: user.id,
      email: user.email,
      name: user.name,
      hasPassword: !!user.password
    });
    
    if (!user.password) {
      console.log('❌ User has no password');
      return;
    }
    
    // Test password
    const testPassword = 'password123';
    const isValid = await bcrypt.compare(testPassword, user.password);
    
    console.log(`Password test for '${testPassword}':`, isValid ? '✅ Valid' : '❌ Invalid');
    
    // Test with wrong password
    const wrongPassword = 'wrongpassword';
    const isWrong = await bcrypt.compare(wrongPassword, user.password);
    
    console.log(`Password test for '${wrongPassword}':`, isWrong ? '✅ Valid' : '❌ Invalid (expected)');
    
  } catch (error) {
    console.error('❌ Error during test:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testLogin();
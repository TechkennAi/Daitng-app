const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function testFirstUser() {
  try {
    console.log('Testing login for devafangideh@gmail.com (first user)...');
    
    // Find user
    const user = await prisma.user.findUnique({
      where: { email: 'devafangideh@gmail.com' }
    });
    
    if (!user) {
      console.log('❌ User not found');
      return;
    }
    
    console.log('✅ User found:', {
      id: user.id,
      email: user.email,
      name: user.name,
      hasPassword: !!user.password,
      createdAt: user.createdAt
    });
    
    if (!user.password) {
      console.log('❌ User has no password');
      return;
    }
    
    // Test common passwords
    const testPasswords = [
      'password123',
      'password',
      '123456789',
      'devafangideh',
      'Redshark@1' // This looks like it might be from the screenshot
    ];
    
    for (const testPassword of testPasswords) {
      const isValid = await bcrypt.compare(testPassword, user.password);
      console.log(`Password test for '${testPassword}':`, isValid ? '✅ Valid' : '❌ Invalid');
      if (isValid) {
        console.log(`🎉 Found correct password: '${testPassword}'`);
        break;
      }
    }
    
  } catch (error) {
    console.error('❌ Error during test:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testFirstUser();
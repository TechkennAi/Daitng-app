const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testDevafangidehUser() {
  try {
    console.log('Testing devafangideh@gmail.com user...');
    
    // Find the user
    const user = await prisma.user.findUnique({
      where: {
        email: 'devafangideh@gmail.com'
      }
    });
    
    if (!user) {
      console.log('❌ User devafangideh@gmail.com not found');
      return;
    }
    
    console.log('✅ User found:', {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      hasPassword: !!user.password
    });
    
    if (!user.password) {
      console.log('❌ User has no password set');
      return;
    }
    
    // Test common passwords
    const testPasswords = [
      'password123',
      'password',
      '123456789',
      'devafangideh',
      'Redshark@1',
      'redshark@1',
      'RedShark@1',
      'deva123',
      'fangideh',
      'deva@123'
    ];
    
    console.log('\nTesting passwords...');
    
    for (const testPassword of testPasswords) {
      const isValid = await bcrypt.compare(testPassword, user.password);
      console.log(`Password "${testPassword}": ${isValid ? '✅ VALID' : '❌ Invalid'}`);
      
      if (isValid) {
        console.log(`\n🎉 WORKING CREDENTIALS FOUND:`);
        console.log(`Email: ${user.email}`);
        console.log(`Password: ${testPassword}`);
        break;
      }
    }
    
  } catch (error) {
    console.error('Error testing user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testDevafangidehUser();
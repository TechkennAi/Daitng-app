const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function verifyCredentials() {
  try {
    console.log('=== CREDENTIAL VERIFICATION ===\n');
    
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        password: true,
        createdAt: true
      },
      orderBy: {
        createdAt: 'asc'
      }
    });
    
    console.log(`Found ${users.length} users in database:\n`);
    
    for (let i = 0; i < users.length; i++) {
      const user = users[i];
      console.log(`User ${i + 1} (${i === 0 ? 'FIRST' : 'SECOND'} user):`);
      console.log(`  Email: ${user.email}`);
      console.log(`  Name: ${user.name}`);
      console.log(`  Created: ${user.createdAt}`);
      console.log(`  Has Password: ${!!user.password}`);
      
      if (user.password) {
        // Test known passwords
        const testPasswords = ['password123', 'Redshark@1', 'password', '123456789'];
        
        for (const testPassword of testPasswords) {
          const isValid = await bcrypt.compare(testPassword, user.password);
          if (isValid) {
            console.log(`  ✅ WORKING CREDENTIALS: ${user.email} / ${testPassword}`);
            break;
          }
        }
      }
      console.log('');
    }
    
    console.log('=== SUMMARY ===');
    console.log('If you want to login with the FIRST user (devafangideh@gmail.com):');
    console.log('  - We need to find the correct password');
    console.log('\nIf you want to login with the SECOND user (test@example.com):');
    console.log('  - Email: test@example.com');
    console.log('  - Password: password123');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

verifyCredentials();
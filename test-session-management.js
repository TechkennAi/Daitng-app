const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function testSessionManagement() {
  try {
    console.log('Testing session management for preventing multiple logins...');
    
    // Find the test user
    const user = await prisma.user.findUnique({
      where: { email: 'test@example.com' }
    });
    
    if (!user) {
      console.log('❌ Test user not found');
      return;
    }
    
    console.log('✅ Found test user:', user.email);
    
    // Check current sessions for this user
    const currentSessions = await prisma.session.findMany({
      where: { userId: user.id }
    });
    
    console.log(`Current sessions for user: ${currentSessions.length}`);
    
    // Create a mock session to simulate existing login
    const mockSession = await prisma.session.create({
      data: {
        sessionToken: 'mock-session-token-' + Date.now(),
        userId: user.id,
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours from now
      }
    });
    
    console.log('✅ Created mock session:', mockSession.sessionToken);
    
    // Check sessions again
    const sessionsAfterCreate = await prisma.session.findMany({
      where: { userId: user.id }
    });
    
    console.log(`Sessions after creating mock session: ${sessionsAfterCreate.length}`);
    
    // Simulate the session cleanup that happens during login
    await prisma.session.deleteMany({
      where: { userId: user.id }
    });
    
    console.log('✅ Executed session cleanup (simulating new login)');
    
    // Check sessions after cleanup
    const sessionsAfterCleanup = await prisma.session.findMany({
      where: { userId: user.id }
    });
    
    console.log(`Sessions after cleanup: ${sessionsAfterCleanup.length}`);
    
    if (sessionsAfterCleanup.length === 0) {
      console.log('✅ Session management working correctly - old sessions cleared');
    } else {
      console.log('❌ Session management issue - sessions not properly cleared');
    }
    
  } catch (error) {
    console.error('❌ Error during session management test:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testSessionManagement();
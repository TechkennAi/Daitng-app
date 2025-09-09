const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkUserCount() {
  try {
    const count = await prisma.user.count();
    console.log('Total users in database:', count);
  } catch (error) {
    console.error('Error counting users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserCount();
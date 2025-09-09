const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkUsers() {
  try {
    const totalUsers = await prisma.user.count();
    console.log('Total users in database:', totalUsers);
    
    const usersWithProfiles = await prisma.user.count({
      where: {
        AND: [
          { name: { not: null } },
          { image: { not: null } },
          { profile: { isNot: null } }
        ]
      }
    });
    console.log('Users with complete profiles:', usersWithProfiles);
    
    // Get a few sample users
    const sampleUsers = await prisma.user.findMany({
      take: 3,
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true
      }
    });
    console.log('Sample users:', sampleUsers);
    
  } catch (error) {
    console.error('Error checking users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUsers();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkMarkSteward() {
  try {
    // Check if Mark Steward exists with the given ID
    const user = await prisma.user.findUnique({
      where: { id: 'cmf4zejar0000m7yklhk3qsv9' },
      include: {
        profile: {
          include: {
            photos: true,
            militaryProfile: true,
            preferences: true
          }
        }
      }
    });
    
    console.log('Mark Steward user data:');
    console.log(JSON.stringify(user, null, 2));
    
    // Also check all users to see who exists
    const allUsers = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        profile: {
          select: {
            id: true,
            profileCompleted: true
          }
        }
      }
    });
    
    console.log('\n=== All Users ===');
    allUsers.forEach(user => {
      console.log(`ID: ${user.id}, Name: ${user.name}, Email: ${user.email}, Profile Complete: ${user.profile?.isComplete || false}`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkMarkSteward();
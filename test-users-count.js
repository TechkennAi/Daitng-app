const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkUsers() {
  try {
    console.log('Checking users in database...');
    
    const userCount = await prisma.user.count();
    console.log(`Total users in database: ${userCount}`);
    
    if (userCount > 0) {
      const users = await prisma.user.findMany({
        take: 5,
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
          profile: {
            select: {
              militaryBranch: true,
              age: true,
              location: true
            }
          }
        }
      });
      
      console.log('\nFirst 5 users:');
      users.forEach((user, index) => {
        console.log(`${index + 1}. ${user.name || 'No name'} (${user.email})`);
        console.log(`   ID: ${user.id}`);
        console.log(`   Created: ${user.createdAt}`);
        if (user.profile) {
          console.log(`   Branch: ${user.profile.militaryBranch || 'Not set'}`);
          console.log(`   Age: ${user.profile.age || 'Not set'}`);
          console.log(`   Location: ${user.profile.location || 'Not set'}`);
        } else {
          console.log('   Profile: Not created');
        }
        console.log('');
      });
    } else {
      console.log('\nNo users found in database.');
      console.log('You may need to create some test users first.');
    }
    
  } catch (error) {
    console.error('Error checking users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUsers();
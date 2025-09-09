const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function testLoginAndDiscover() {
  try {
    console.log('Testing login credentials and discover data...');
    
    // Check if we have users with passwords
    const usersWithPasswords = await prisma.user.findMany({
      where: {
        password: {
          not: null
        }
      },
      select: {
        id: true,
        email: true,
        name: true,
        password: true
      }
    });
    
    console.log(`\nFound ${usersWithPasswords.length} users with passwords:`);
    
    for (const user of usersWithPasswords) {
      console.log(`- ${user.email} (${user.name})`);
      
      // Test if password is 'Redshark@1' for devafangideh@gmail.com
      if (user.email === 'devafangideh@gmail.com') {
        const isValidPassword = await bcrypt.compare('Redshark@1', user.password);
        console.log(`  Password 'Redshark@1' is valid: ${isValidPassword}`);
      }
    }
    
    // Check profiles that would show in discover for each user
    console.log('\n=== DISCOVER DATA FOR EACH USER ===');
    
    for (const user of usersWithPasswords) {
      console.log(`\nFor user: ${user.email}`);
      
      // Simulate the discover API query (excluding the current user)
      const profiles = await prisma.profile.findMany({
        where: {
          userId: {
            not: user.id // Exclude current user
          }
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true
            }
          },
          militaryProfile: true,
          photos: true,
          interests: true
        }
      });
      
      // Transform and filter like the API does
      const members = profiles.map(profile => ({
        id: profile.userId,
        name: profile.user.name || 'Unknown',
        age: profile.age || 0,
        rank: profile.militaryProfile?.rank || 'Not specified',
        branch: profile.militaryProfile?.branch || 'Not specified',
        location: profile.location || 'Location not specified',
        bio: profile.bio || 'No bio available',
        interests: profile.interests?.map(interest => interest.name) || [],
        photos: profile.photos.map(photo => photo.url) || [],
        isOnline: profile.isOnline || false,
        isVerified: profile.verified || false
      }));

      const completeMembers = members.filter(member => 
        member.age > 0 && 
        member.bio !== 'No bio available' && 
        member.rank !== 'Not specified' &&
        member.branch !== 'Not specified'
      );
      
      console.log(`  Would see ${completeMembers.length} profiles:`);
      completeMembers.forEach(member => {
        console.log(`    - ${member.name}, ${member.age}, ${member.rank}, ${member.branch}`);
      });
    }
    
    console.log('\n=== RECOMMENDATIONS ===');
    console.log('1. Log in with: devafangideh@gmail.com / Redshark@1');
    console.log('2. Navigate to /browse page');
    console.log('3. You should see the profiles listed above');
    
  } catch (error) {
    console.error('Error testing login and discover:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testLoginAndDiscover();
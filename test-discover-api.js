const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testDiscoverAPI() {
  try {
    console.log('Testing discover API logic...');
    
    // Get all users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true
      }
    });
    
    console.log(`\nFound ${users.length} users:`);
    users.forEach(user => {
      console.log(`- ${user.email} (${user.name}) - ID: ${user.id}`);
    });
    
    // Test discover logic for each user
    for (const user of users) {
      console.log(`\n=== Testing discover for ${user.email} ===`);
      
      // Simulate the discover API query
      const profiles = await prisma.profile.findMany({
        where: {
          userId: {
            not: user.id // Exclude current user
          },
          age: {
            gte: 18,
            lte: 65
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
          photos: {
            orderBy: {
              isMain: 'desc'
            }
          },
          interests: true
        },
        orderBy: {
          isOnline: 'desc'
        }
      });
      
      console.log(`Found ${profiles.length} other profiles`);
      
      // Transform the data like the API does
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
      
      // Filter out incomplete profiles like the API does
      const completeMembers = members.filter(member => 
        member.age > 0 && 
        member.bio !== 'No bio available' && 
        member.rank !== 'Not specified' &&
        member.branch !== 'Not specified'
      );
      
      console.log(`Complete members for ${user.email}: ${completeMembers.length}`);
      
      completeMembers.forEach((member, index) => {
        console.log(`  ${index + 1}. ${member.name} (${member.age}) - ${member.rank}, ${member.branch}`);
      });
    }
    
  } catch (error) {
    console.error('Error testing discover API:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testDiscoverAPI();
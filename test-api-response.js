const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testApiResponse() {
  try {
    console.log('Testing what the discover API should return...');
    
    // Get all users first
    const allUsers = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true
      }
    });
    
    console.log('\nAll users in database:');
    allUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name} (${user.email}) - ID: ${user.id}`);
    });
    
    // Simulate the discover API query (excluding first user as current user)
    const currentUserId = allUsers[0]?.id; // Assume first user is logged in
    
    const profiles = await prisma.profile.findMany({
      where: {
        userId: {
          not: currentUserId // Exclude current user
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
      },
      take: 10,
      skip: 0
    });
    
    console.log(`\nAPI would return ${profiles.length} profiles (excluding current user ${allUsers[0]?.name}):`);
    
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
      isVerified: profile.verified || false,
      distance: '5 km away'
    }));
    
    members.forEach((member, index) => {
      console.log(`\n${index + 1}. ${member.name}`);
      console.log(`   Age: ${member.age}`);
      console.log(`   Rank: ${member.rank}`);
      console.log(`   Branch: ${member.branch}`);
      console.log(`   Location: ${member.location}`);
      console.log(`   Bio: ${member.bio.substring(0, 50)}...`);
      console.log(`   Photos: ${member.photos.length}`);
      console.log(`   Interests: ${member.interests.length}`);
    });
    
    console.log(`\n✅ Total members that should be displayed: ${members.length}`);
    
  } catch (error) {
    console.error('Error testing API response:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testApiResponse();
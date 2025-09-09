const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testMembersPageData() {
  try {
    console.log('Testing members page data...');
    
    // Test the same query that the discover API uses
    const profiles = await prisma.profile.findMany({
      where: {
        userId: {
          not: 'test-user-id' // Exclude current user (using placeholder)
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

    console.log(`\nFound ${profiles.length} profiles for members page:`);
    
    profiles.forEach((profile, index) => {
      console.log(`\n${index + 1}. ${profile.user.name || 'Unknown'}`);
      console.log(`   Age: ${profile.age || 'Not specified'}`);
      console.log(`   Rank: ${profile.militaryProfile?.rank || 'Not specified'}`);
      console.log(`   Branch: ${profile.militaryProfile?.branch || 'Not specified'}`);
      console.log(`   Location: ${profile.location || 'Not specified'}`);
      console.log(`   Bio: ${profile.bio ? profile.bio.substring(0, 50) + '...' : 'No bio'}`);
      console.log(`   Photos: ${profile.photos.length} photo(s)`);
      console.log(`   Interests: ${profile.interests?.map(i => i.name).join(', ') || 'None'}`);
      console.log(`   Online: ${profile.isOnline ? 'Yes' : 'No'}`);
      console.log(`   Verified: ${profile.verified ? 'Yes' : 'No'}`);
    });

    // Filter for complete profiles (same logic as discover API)
    const completeProfiles = profiles.filter(profile => 
      profile.age && 
      profile.bio && 
      profile.militaryProfile?.rank && 
      profile.militaryProfile?.branch
    );

    console.log(`\n\nComplete profiles ready for display: ${completeProfiles.length}`);
    
    if (completeProfiles.length === 0) {
      console.log('\n⚠️  No complete profiles found. Users need to fill out their profiles.');
    } else {
      console.log('\n✅ Members page should display real users!');
    }

  } catch (error) {
    console.error('Error testing members page data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testMembersPageData();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testDiscoverData() {
  try {
    console.log('Testing discover data...');
    
    // Fetch profiles with military data like the API does
    const profiles = await prisma.profile.findMany({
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

    console.log(`\nFound ${profiles.length} profiles in database:`);
    
    profiles.forEach((profile, index) => {
      console.log(`\n--- Profile ${index + 1} ---`);
      console.log(`User: ${profile.user.name} (${profile.user.email})`);
      console.log(`Age: ${profile.age || 'Not set'}`);
      console.log(`Bio: ${profile.bio || 'Not set'}`);
      console.log(`Location: ${profile.location || 'Not set'}`);
      
      if (profile.militaryProfile) {
        console.log(`Rank: ${profile.militaryProfile.rank}`);
        console.log(`Branch: ${profile.militaryProfile.branch}`);
        console.log(`Years of Service: ${profile.militaryProfile.yearsOfService}`);
      } else {
        console.log('Military Profile: Not set');
      }
      
      console.log(`Photos: ${profile.photos.length} photos`);
      console.log(`Interests: ${profile.interests.length} interests`);
      
      // Check if this profile would be included in discover results
      const hasCompleteData = profile.age > 0 && 
                             profile.bio && 
                             profile.bio !== 'No bio available' && 
                             profile.militaryProfile?.rank && 
                             profile.militaryProfile?.branch;
      
      console.log(`Would show in discover: ${hasCompleteData ? 'YES' : 'NO'}`);
    });
    
    // Transform data like the API does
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

    // Filter out profiles without complete data
    const completeMembers = members.filter(member => 
      member.age > 0 && 
      member.bio !== 'No bio available' && 
      member.rank !== 'Not specified' &&
      member.branch !== 'Not specified'
    );
    
    console.log(`\n\n=== DISCOVER API RESULTS ===`);
    console.log(`Total profiles: ${members.length}`);
    console.log(`Complete profiles (would show): ${completeMembers.length}`);
    
    if (completeMembers.length > 0) {
      console.log('\nProfiles that would show in discover:');
      completeMembers.forEach((member, index) => {
        console.log(`${index + 1}. ${member.name}, ${member.age}, ${member.rank}, ${member.branch}`);
      });
    } else {
      console.log('\n❌ No complete profiles found - this is why discover page shows no users!');
    }
    
  } catch (error) {
    console.error('Error testing discover data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testDiscoverData();
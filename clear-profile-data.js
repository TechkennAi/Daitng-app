const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function clearProfileData() {
  try {
    // Find the existing user
    const user = await prisma.user.findUnique({
      where: { email: 'devafangideh@gmail.com' }
    });

    if (!user) {
      console.log('User not found');
      return;
    }

    console.log('Found user:', user.email);

    // Find the profile
    const profile = await prisma.profile.findUnique({
      where: { userId: user.id }
    });

    if (!profile) {
      console.log('Profile not found');
      return;
    }

    console.log('Found profile:', profile.id);

    // Clear basic profile data
    await prisma.profile.update({
      where: { id: profile.id },
      data: {
        age: null,
        location: '',
        bio: '',
        height: '',
        relationshipGoals: ''
      }
    });

    console.log('Basic profile data cleared');

    // Clear military profile data
    await prisma.militaryProfile.updateMany({
      where: { profileId: profile.id },
      data: {
        rank: '',
        branch: '',
        yearsOfService: 0,
        occupation: '',
        education: '',
        securityClearance: ''
      }
    });

    console.log('Military profile data cleared');

    // Delete all interests
    await prisma.interest.deleteMany({ 
      where: { profileId: profile.id } 
    });

    console.log('Interests cleared');

    // Delete all personality traits
    await prisma.personalityTrait.deleteMany({ 
      where: { profileId: profile.id } 
    });

    console.log('Personality traits cleared');

    // Clear lifestyle data
    await prisma.lifestyle.updateMany({
      where: { profileId: profile.id },
      data: {
        drinking: '',
        smoking: '',
        exercise: '',
        diet: '',
        pets: ''
      }
    });

    console.log('Lifestyle data cleared');

    // Clear preferences data
    await prisma.preference.updateMany({
      where: { profileId: profile.id },
      data: {
        ageRangeMin: null,
        ageRangeMax: null,
        maxDistance: null,
        relationshipType: '',
        dealBreakers: '',
        preferredRank: '',
        preferredBranch: '',
        wantChildren: '',
        religion: '',
        politicalViews: ''
      }
    });

    console.log('Preferences data cleared');

    console.log('\n✅ All profile data has been cleared successfully!');
    console.log('The profile now contains placeholder/empty values for new user registration.');

  } catch (error) {
    console.error('Error clearing profile data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

clearProfileData();
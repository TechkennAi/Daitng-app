const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testProfileData() {
  try {
    console.log('Testing profile data structure...');
    
    // Get the first user
    const user = await prisma.user.findFirst();
    if (!user) {
      console.log('❌ No users found');
      return;
    }
    
    console.log(`\n📋 Testing profile for user: ${user.email}`);
    
    // Check if profile exists
    let profile = await prisma.profile.findUnique({
      where: { userId: user.id },
    });
    
    if (!profile) {
      console.log('🆕 No profile found, creating basic profile...');
      profile = await prisma.profile.create({
        data: {
          userId: user.id,
        },
      });
    }
    
    console.log('✅ Basic profile:', {
      id: profile.id,
      userId: profile.userId,
      bio: profile.bio,
      age: profile.age,
      location: profile.location,
      height: profile.height,
      relationshipGoals: profile.relationshipGoals
    });
    
    // Check related data
    const [militaryProfile, photos, interests, personalityTraits, lifestyle, preferences] = await Promise.all([
      prisma.militaryProfile.findUnique({ where: { profileId: profile.id } }),
      prisma.photo.findMany({ where: { profileId: profile.id }, orderBy: { isMain: 'desc' } }),
      prisma.interest.findMany({ where: { profileId: profile.id } }),
      prisma.personalityTrait.findMany({ where: { profileId: profile.id } }),
      prisma.lifestyle.findUnique({ where: { profileId: profile.id } }),
      prisma.preference.findUnique({ where: { profileId: profile.id } }),
    ]);
    
    console.log('\n📊 Related data:');
    console.log('Military Profile:', militaryProfile || 'None');
    console.log('Photos:', photos.length > 0 ? `${photos.length} photos` : 'None');
    console.log('Interests:', interests.length > 0 ? `${interests.length} interests` : 'None');
    console.log('Personality Traits:', personalityTraits.length > 0 ? `${personalityTraits.length} traits` : 'None');
    console.log('Lifestyle:', lifestyle || 'None');
    console.log('Preferences:', preferences || 'None');
    
    // Show what the API would return
    const fullProfile = {
      ...profile,
      militaryProfile,
      photos,
      interests,
      personalityTraits,
      lifestyle,
      preferences,
    };
    
    console.log('\n🎯 Complete profile structure that API returns:');
    console.log(JSON.stringify(fullProfile, null, 2));
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testProfileData();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function populateKenProfile() {
  try {
    // Find the existing user
    const user = await prisma.user.findUnique({
      where: { email: 'kenafangideh@gmail.com' }
    });

    if (!user) {
      console.log('User not found');
      return;
    }

    console.log('Found user:', user.email);

    // Create or update basic profile
    const profile = await prisma.profile.upsert({
      where: { userId: user.id },
      update: {
        age: 32,
        location: 'Abuja, Nigeria',
        bio: 'Navy officer with 12 years of experience. Love the ocean, sailing, and adventure sports. Looking for someone who shares my passion for life and service.',
        height: '5\'10"',
        relationshipGoals: 'Seeking a meaningful long-term relationship'
      },
      create: {
        userId: user.id,
        age: 32,
        location: 'Abuja, Nigeria',
        bio: 'Navy officer with 12 years of experience. Love the ocean, sailing, and adventure sports. Looking for someone who shares my passion for life and service.',
        height: '5\'10"',
        relationshipGoals: 'Seeking a meaningful long-term relationship'
      }
    });

    console.log('Profile created/updated:', profile.id);

    // Create military profile
    const militaryProfile = await prisma.militaryProfile.upsert({
      where: { profileId: profile.id },
      update: {
        rank: 'Lieutenant Commander',
        branch: 'Nigerian Navy',
        yearsOfService: 12,
        occupation: 'Naval Officer',
        education: 'Nigerian Naval Academy',
        securityClearance: 'Top Secret'
      },
      create: {
        profileId: profile.id,
        rank: 'Lieutenant Commander',
        branch: 'Nigerian Navy',
        yearsOfService: 12,
        occupation: 'Naval Officer',
        education: 'Nigerian Naval Academy',
        securityClearance: 'Top Secret'
      }
    });

    console.log('Military profile created/updated:', militaryProfile.id);

    // Add interests
    const interests = [
      { name: 'Sailing', category: 'Sports & Recreation' },
      { name: 'Swimming', category: 'Sports & Recreation' },
      { name: 'Adventure Sports', category: 'Sports & Recreation' },
      { name: 'Travel', category: 'Lifestyle' },
      { name: 'Photography', category: 'Arts & Creativity' },
      { name: 'Fitness', category: 'Health & Wellness' }
    ];

    // Delete existing interests first
    await prisma.interest.deleteMany({
      where: { profileId: profile.id }
    });

    // Create new interests
    const createdInterests = await prisma.interest.createMany({
      data: interests.map(interest => ({
        profileId: profile.id,
        name: interest.name,
        category: interest.category
      }))
    });

    console.log('Interests created:', createdInterests.count);

    // Add personality traits
    const traits = [
      { trait: 'Adventurous', percentage: 85 },
      { trait: 'Loyal', percentage: 92 },
      { trait: 'Disciplined', percentage: 88 },
      { trait: 'Outgoing', percentage: 75 },
      { trait: 'Honest', percentage: 95 }
    ];

    // Delete existing traits first
    await prisma.personalityTrait.deleteMany({
      where: { profileId: profile.id }
    });

    // Create new traits
    const createdTraits = await prisma.personalityTrait.createMany({
      data: traits.map(traitData => ({
        profileId: profile.id,
        trait: traitData.trait,
        percentage: traitData.percentage
      }))
    });

    console.log('Personality traits created:', createdTraits.count);

    // Create lifestyle
    const lifestyle = await prisma.lifestyle.upsert({
      where: { profileId: profile.id },
      update: {
        smoking: 'Never',
        drinking: 'Socially',
        exercise: 'Daily',
        diet: 'Balanced',
        pets: 'Love dogs'
      },
      create: {
        profileId: profile.id,
        smoking: 'Never',
        drinking: 'Socially',
        exercise: 'Daily',
        diet: 'Balanced',
        pets: 'Love dogs'
      }
    });

    console.log('Lifestyle created/updated:', lifestyle.id);

    // Create preferences
    const preferences = await prisma.preference.upsert({
      where: { profileId: profile.id },
      update: {
        ageRangeMin: 25,
        ageRangeMax: 40,
        maxDistance: 100,
        relationshipType: 'Serious relationship'
      },
      create: {
        profileId: profile.id,
        ageRangeMin: 25,
        ageRangeMax: 40,
        maxDistance: 100,
        relationshipType: 'Serious relationship'
      }
    });

    console.log('Preferences created/updated:', preferences.id);

    console.log('\n✅ Ken\'s profile data populated successfully!');
    console.log('The profile should now appear on the members page.');

  } catch (error) {
    console.error('❌ Error populating profile data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

populateKenProfile();
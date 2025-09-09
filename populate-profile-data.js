const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function populateProfileData() {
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

    // Create or update basic profile
    const profile = await prisma.profile.upsert({
      where: { userId: user.id },
      update: {
        age: 28,
        location: 'Lagos, Nigeria',
        bio: 'Dedicated military officer passionate about serving my country and building meaningful connections. I enjoy fitness, reading military history, and exploring new cultures.',
        height: '6\'2"',
        relationshipGoals: 'Looking for a serious relationship that could lead to marriage'
      },
      create: {
        userId: user.id,
        age: 28,
        location: 'Lagos, Nigeria',
        bio: 'Dedicated military officer passionate about serving my country and building meaningful connections. I enjoy fitness, reading military history, and exploring new cultures.',
        height: '6\'2"',
        relationshipGoals: 'Looking for a serious relationship that could lead to marriage'
      }
    });

    console.log('Profile created/updated:', profile.id);

    // Create military profile
    const militaryProfile = await prisma.militaryProfile.upsert({
      where: { profileId: profile.id },
      update: {
        rank: 'Captain',
        branch: 'Nigerian Army',
        yearsOfService: 8,
        occupation: 'Military Officer',
        education: 'Nigerian Defence Academy',
        securityClearance: 'Secret'
      },
      create: {
        profileId: profile.id,
        rank: 'Captain',
        branch: 'Nigerian Army',
        yearsOfService: 8,
        occupation: 'Military Officer',
        education: 'Nigerian Defence Academy',
        securityClearance: 'Secret'
      }
    });

    console.log('Military profile created/updated:', militaryProfile.id);

    // Delete existing interests and create new ones
    await prisma.interest.deleteMany({ where: { profileId: profile.id } });
    const interests = [
      { name: 'Fitness & Training', category: 'Sports', profileId: profile.id },
      { name: 'Military History', category: 'Education', profileId: profile.id },
      { name: 'Leadership', category: 'Professional', profileId: profile.id },
      { name: 'Travel', category: 'Lifestyle', profileId: profile.id },
      { name: 'Reading', category: 'Hobbies', profileId: profile.id },
      { name: 'Cooking', category: 'Hobbies', profileId: profile.id }
    ];
    await prisma.interest.createMany({ data: interests });
    console.log('Interests created:', interests.length);

    // Delete existing personality traits and create new ones
    await prisma.personalityTrait.deleteMany({ where: { profileId: profile.id } });
    const personalityTraits = [
      { trait: 'Leadership', percentage: 90, profileId: profile.id },
      { trait: 'Loyalty', percentage: 95, profileId: profile.id },
      { trait: 'Discipline', percentage: 88, profileId: profile.id },
      { trait: 'Humor', percentage: 75, profileId: profile.id },
      { trait: 'Adventurous', percentage: 80, profileId: profile.id }
    ];
    await prisma.personalityTrait.createMany({ data: personalityTraits });
    console.log('Personality traits created:', personalityTraits.length);

    // Create lifestyle
    const lifestyle = await prisma.lifestyle.upsert({
      where: { profileId: profile.id },
      update: {
        drinking: 'Socially',
        smoking: 'Never',
        exercise: 'Daily',
        diet: 'Balanced',
        pets: 'Love dogs',
        socialHabits: 'Outgoing',
        livingSituation: 'Military base housing',
        workSchedule: 'Standard military hours',
        travelFrequency: 'Occasionally for deployment'
      },
      create: {
        profileId: profile.id,
        drinking: 'Socially',
        smoking: 'Never',
        exercise: 'Daily',
        diet: 'Balanced',
        pets: 'Love dogs',
        socialHabits: 'Outgoing',
        livingSituation: 'Military base housing',
        workSchedule: 'Standard military hours',
        travelFrequency: 'Occasionally for deployment'
      }
    });

    console.log('Lifestyle created/updated:', lifestyle.id);

    // Create preferences
    const preferences = await prisma.preference.upsert({
      where: { profileId: profile.id },
      update: {
        ageRangeMin: 24,
        ageRangeMax: 35,
        maxDistance: 100,
        relationshipType: 'Long-term relationship',
        dealBreakers: JSON.stringify(['Smoking', 'Dishonesty', 'Lack of ambition']),
        preferredRank: 'Any',
        preferredBranch: 'Any',
        wantChildren: 'Yes, someday',
        religion: 'Christian',
        politicalViews: 'Moderate'
      },
      create: {
        profileId: profile.id,
        ageRangeMin: 24,
        ageRangeMax: 35,
        maxDistance: 100,
        relationshipType: 'Long-term relationship',
        dealBreakers: JSON.stringify(['Smoking', 'Dishonesty', 'Lack of ambition']),
        preferredRank: 'Any',
        preferredBranch: 'Any',
        wantChildren: 'Yes, someday',
        religion: 'Christian',
        politicalViews: 'Moderate'
      }
    });

    console.log('Preferences created/updated:', preferences.id);

    console.log('\n✅ Profile data populated successfully!');
    console.log('You can now log in with: devafangideh@gmail.com / Redshark@1');
    console.log('The profile page should now display comprehensive data.');

  } catch (error) {
    console.error('Error populating profile data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

populateProfileData();
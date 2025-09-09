const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function completeMarkStewardProfile() {
  try {
    console.log('Completing Mark Steward\'s profile...');
    
    // Find Mark Steward's user record
    const user = await prisma.user.findUnique({
      where: { id: 'cmf4zejar0000m7yklhk3qsv9' },
      include: {
        profile: {
          include: {
            militaryProfile: true
          }
        }
      }
    });

    if (!user) {
      console.log('❌ Mark Steward not found');
      return;
    }

    console.log('✅ Found Mark Steward:', user.email);

    // Update or create his profile with complete data
    const profile = await prisma.profile.upsert({
      where: { userId: user.id },
      update: {
        age: 29,
        location: 'Lagos, Nigeria',
        bio: 'Army officer with 8 years of service. Passionate about fitness, leadership, and serving my country. Looking for someone who values loyalty and adventure.',
        height: '6\'0"',
        relationshipGoals: 'Seeking a serious relationship',
        profileCompleted: true
      },
      create: {
        userId: user.id,
        age: 29,
        location: 'Lagos, Nigeria',
        bio: 'Army officer with 8 years of service. Passionate about fitness, leadership, and serving my country. Looking for someone who values loyalty and adventure.',
        height: '6\'0"',
        relationshipGoals: 'Seeking a serious relationship',
        profileCompleted: true
      }
    });

    console.log('✅ Profile updated:', profile.id);

    // Create or update military profile
    const militaryProfile = await prisma.militaryProfile.upsert({
      where: { profileId: profile.id },
      update: {
        rank: 'Captain',
        branch: 'Nigerian Army',
        yearsOfService: 8,
        occupation: 'Infantry Officer',
        education: 'Nigerian Defence Academy',
        securityClearance: 'Secret'
      },
      create: {
        profileId: profile.id,
        rank: 'Captain',
        branch: 'Nigerian Army',
        yearsOfService: 8,
        occupation: 'Infantry Officer',
        education: 'Nigerian Defence Academy',
        securityClearance: 'Secret'
      }
    });

    console.log('✅ Military profile updated:', militaryProfile.id);

    // Add some interests
    const interests = [
      { name: 'Fitness', category: 'Health & Wellness' },
      { name: 'Leadership', category: 'Professional' },
      { name: 'Hiking', category: 'Sports & Recreation' },
      { name: 'Reading', category: 'Arts & Creativity' },
      { name: 'Travel', category: 'Lifestyle' }
    ];

    // Delete existing interests first
    await prisma.interest.deleteMany({
      where: { profileId: profile.id }
    });

    // Create new interests
    for (const interest of interests) {
      await prisma.interest.create({
        data: {
          profileId: profile.id,
          name: interest.name,
          category: interest.category
        }
      });
    }

    console.log('✅ Added interests');

    // Add preferences
    await prisma.preference.upsert({
      where: { profileId: profile.id },
      update: {
        ageRangeMin: 24,
        ageRangeMax: 32,
        maxDistance: 100,
        relationshipType: 'Long-term relationship',
        preferredRank: 'Any',
        preferredBranch: 'Any'
      },
      create: {
        profileId: profile.id,
        ageRangeMin: 24,
        ageRangeMax: 32,
        maxDistance: 100,
        relationshipType: 'Long-term relationship',
        preferredRank: 'Any',
        preferredBranch: 'Any'
      }
    });

    console.log('✅ Added preferences');

    console.log('\n🎉 Mark Steward\'s profile is now complete!');
    console.log('He should now appear on the members/discover page.');

  } catch (error) {
    console.error('❌ Error completing profile:', error);
  } finally {
    await prisma.$disconnect();
  }
}

completeMarkStewardProfile();
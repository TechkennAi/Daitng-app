const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const sampleUsers = [
  {
    email: 'test@example.com',
    profile: {
      age: 26,
      location: 'Abuja, Nigeria',
      bio: 'Air Force pilot with a passion for adventure and exploring new horizons. Love traveling, photography, and meeting new people.',
      height: '5\'8"',
      relationshipGoals: 'Looking for someone special to share adventures with'
    },
    military: {
      rank: 'Lieutenant',
      branch: 'Nigerian Air Force',
      yearsOfService: 4,
      occupation: 'Pilot',
      education: 'Nigerian Air Force Academy'
    }
  },
  {
    email: 'kennethkendrick430@gmail.com',
    profile: {
      age: 30,
      location: 'Port Harcourt, Nigeria',
      bio: 'Navy officer dedicated to protecting our waters. Enjoy swimming, sailing, and coastal adventures. Looking for meaningful connections.',
      height: '6\'0"',
      relationshipGoals: 'Seeking a long-term relationship'
    },
    military: {
      rank: 'Commander',
      branch: 'Nigerian Navy',
      yearsOfService: 10,
      occupation: 'Naval Officer',
      education: 'Nigerian Naval Academy'
    }
  },
  {
    email: 'john@example.com',
    profile: {
      age: 29,
      location: 'Kaduna, Nigeria',
      bio: 'Army engineer passionate about building and creating. Love outdoor activities, hiking, and spending time with family.',
      height: '5\'11"',
      relationshipGoals: 'Looking for someone to build a future with'
    },
    military: {
      rank: 'Major',
      branch: 'Nigerian Army',
      yearsOfService: 7,
      occupation: 'Military Engineer',
      education: 'Nigerian Defence Academy'
    }
  },
  {
    email: 'jane@example.com',
    profile: {
      age: 27,
      location: 'Enugu, Nigeria',
      bio: 'Medical officer in the Army, dedicated to helping others. Enjoy reading, yoga, and volunteering in my free time.',
      height: '5\'6"',
      relationshipGoals: 'Looking for a caring and understanding partner'
    },
    military: {
      rank: 'Captain',
      branch: 'Nigerian Army',
      yearsOfService: 5,
      occupation: 'Medical Officer',
      education: 'University of Nigeria Medical School'
    }
  }
];

const interests = [
  ['Fitness', 'Travel', 'Photography', 'Music', 'Reading'],
  ['Aviation', 'Technology', 'Sports', 'Movies', 'Cooking'],
  ['Swimming', 'Sailing', 'Fishing', 'Beach activities', 'Water sports'],
  ['Engineering', 'Hiking', 'Camping', 'Family time', 'DIY projects'],
  ['Medicine', 'Yoga', 'Volunteering', 'Books', 'Meditation']
];

async function populateMultipleUsers() {
  try {
    for (let i = 0; i < sampleUsers.length; i++) {
      const userData = sampleUsers[i];
      
      // Find the user
      const user = await prisma.user.findUnique({
        where: { email: userData.email }
      });

      if (!user) {
        console.log(`User not found: ${userData.email}`);
        continue;
      }

      console.log(`Processing user: ${userData.email}`);

      // Create or update profile
      const profile = await prisma.profile.upsert({
        where: { userId: user.id },
        update: userData.profile,
        create: {
          userId: user.id,
          ...userData.profile
        }
      });

      // Create or update military profile
      await prisma.militaryProfile.upsert({
        where: { profileId: profile.id },
        update: userData.military,
        create: {
          profileId: profile.id,
          ...userData.military
        }
      });

      // Add interests
      await prisma.interest.deleteMany({
        where: { profileId: profile.id }
      });

      for (const interest of interests[i] || interests[0]) {
        await prisma.interest.create({
          data: {
            profileId: profile.id,
            name: interest,
            category: 'General'
          }
        });
      }

      // Add preferences
      await prisma.preference.upsert({
        where: { profileId: profile.id },
        update: {
          ageRangeMin: 22,
          ageRangeMax: 35,
          maxDistance: 150,
          relationshipType: 'Long-term relationship',
          preferredRank: 'Any',
          preferredBranch: 'Any'
        },
        create: {
          profileId: profile.id,
          ageRangeMin: 22,
          ageRangeMax: 35,
          maxDistance: 150,
          relationshipType: 'Long-term relationship',
          preferredRank: 'Any',
          preferredBranch: 'Any'
        }
      });

      console.log(`✅ Profile updated for: ${userData.email}`);
    }

    console.log('\n🎉 All user profiles populated successfully!');
    console.log('You should now see multiple users on the discover page.');

  } catch (error) {
    console.error('Error populating user data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

populateMultipleUsers();
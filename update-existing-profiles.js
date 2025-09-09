const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function updateExistingProfiles() {
  try {
    // Find all profiles that have basic required fields filled but profileCompleted is false
    const profiles = await prisma.profile.findMany({
      where: {
        profileCompleted: false,
        AND: [
          { age: { not: null } },
          { location: { not: null } },
          { bio: { not: null } }
        ]
      },
      include: {
        user: true
      }
    });

    console.log(`Found ${profiles.length} profiles that appear to be completed but not marked as such.`);

    if (profiles.length > 0) {
      // Update all these profiles to mark them as completed
      const updateResult = await prisma.profile.updateMany({
        where: {
          id: {
            in: profiles.map(p => p.id)
          }
        },
        data: {
          profileCompleted: true
        }
      });

      console.log(`✅ Updated ${updateResult.count} profiles to mark them as completed.`);
      console.log('These users will no longer see the profile completion modal.');
    } else {
      console.log('No profiles found that need updating.');
    }

  } catch (error) {
    console.error('Error updating profiles:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateExistingProfiles();
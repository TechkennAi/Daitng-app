const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function verifyMarkProfile() {
  try {
    console.log('Checking Mark Steward profile...');
    
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: {
        id: 'cmf4zejar0000m7yklhk3qsv9'
      },
      include: {
        profile: {
          include: {
            photos: true,
            interests: true,
            militaryProfile: true
          }
        }
      }
    });
    
    if (!user) {
      console.log('❌ User not found');
      return;
    }
    
    console.log('✅ User found:', user.name);
    console.log('Profile completed:', user.profile?.profileCompleted);
    console.log('Age:', user.profile?.age);
    console.log('Bio:', user.profile?.bio ? 'Present' : 'Missing');
    console.log('Military rank:', user.profile?.militaryProfile?.rank);
    console.log('Military branch:', user.profile?.militaryProfile?.branch);
    console.log('Photos count:', user.profile?.photos?.length || 0);
    console.log('Interests count:', user.profile?.interests?.length || 0);
    
    // Check if profile meets completeness criteria
    const isComplete = user.profile?.age && 
                      user.profile?.bio && 
                      user.profile?.militaryProfile?.rank && 
                      user.profile?.militaryProfile?.branch;
    
    console.log('Profile is complete:', isComplete);
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

verifyMarkProfile();
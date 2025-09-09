const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkBranches() {
  try {
    console.log('🔍 Checking Military Branches in Database...');
    console.log('=' .repeat(50));
    
    // Get all unique branches from the database
    const branches = await prisma.militaryProfile.findMany({
      select: {
        branch: true
      },
      distinct: ['branch']
    });
    
    console.log('📊 Branches found in database:');
    branches.forEach((b, index) => {
      console.log(`${index + 1}. "${b.branch}"`);
    });
    
    console.log('');
    console.log('🔍 Sample military profiles with branches:');
    const sampleProfiles = await prisma.militaryProfile.findMany({
      take: 10,
      select: {
        branch: true,
        rank: true,
        profile: {
          select: {
            user: {
              select: {
                name: true
              }
            }
          }
        }
      }
    });
    
    sampleProfiles.forEach((profile, index) => {
      console.log(`${index + 1}. ${profile.profile.user.name} - Branch: "${profile.branch}" - Rank: ${profile.rank}`);
    });
    
  } catch (error) {
    console.error('❌ Error checking branches:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkBranches();
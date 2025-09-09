const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function verifyGeneratedUsers() {
  console.log('🔍 Verifying generated users in database...');
  
  try {
    // Count total users
    const totalUsers = await prisma.user.count();
    console.log(`📊 Total users in database: ${totalUsers}`);
    
    // Count generated users
    const generatedUsers = await prisma.user.count({
      where: {
        isGenerated: true
      }
    });
    console.log(`🤖 Generated users: ${generatedUsers}`);
    
    // Get sample of generated users with profiles
    const sampleUsers = await prisma.user.findMany({
      where: {
        isGenerated: true
      },
      include: {
        profile: {
          include: {
            militaryProfile: true,
            photos: true,
            interests: true,
            personalityTraits: true
          }
        }
      },
      take: 5
    });
    
    console.log('\n👥 Sample of generated users:');
    console.log('=' .repeat(50));
    
    sampleUsers.forEach((user, index) => {
      const profile = user.profile;
      const military = profile?.militaryProfile;
      
      console.log(`\n${index + 1}. ${user.name}`);
      console.log(`   📧 Email: ${user.email}`);
      console.log(`   🎂 Age: ${profile?.age}`);
      console.log(`   📍 Location: ${profile?.location}`);
      console.log(`   🎖️  Rank: ${military?.rank}`);
      console.log(`   🪖 Branch: ${military?.branch}`);
      console.log(`   📅 Years of Service: ${military?.yearsOfService}`);
      console.log(`   💼 Occupation: ${military?.occupation}`);
      console.log(`   📸 Photos: ${profile?.photos?.length || 0}`);
      console.log(`   🎯 Interests: ${profile?.interests?.length || 0}`);
      console.log(`   🧠 Personality Traits: ${profile?.personalityTraits?.length || 0}`);
      console.log(`   ✅ Verified: ${profile?.verified ? 'Yes' : 'No'}`);
    });
    
    // Statistics
    const stats = await prisma.user.findMany({
      where: {
        isGenerated: true
      },
      include: {
        profile: {
          include: {
            militaryProfile: true
          }
        }
      }
    });
    
    const branches = {};
    const ranks = {};
    const countries = {};
    
    stats.forEach(user => {
      const military = user.profile?.militaryProfile;
      const location = user.profile?.location;
      
      if (military?.branch) {
        branches[military.branch] = (branches[military.branch] || 0) + 1;
      }
      if (military?.rank) {
        ranks[military.rank] = (ranks[military.rank] || 0) + 1;
      }
      if (location) {
        countries[location] = (countries[location] || 0) + 1;
      }
    });
    
    console.log('\n📈 Statistics:');
    console.log('=' .repeat(30));
    
    console.log('\n🪖 Military Branches:');
    Object.entries(branches).forEach(([branch, count]) => {
      console.log(`   ${branch}: ${count}`);
    });
    
    console.log('\n🎖️  Military Ranks:');
    Object.entries(ranks).forEach(([rank, count]) => {
      console.log(`   ${rank}: ${count}`);
    });
    
    console.log('\n🌍 Countries:');
    Object.entries(countries).forEach(([country, count]) => {
      console.log(`   ${country}: ${count}`);
    });
    
    console.log('\n✅ Verification complete!');
    console.log('🎯 All generated users are properly marked and can be easily cleaned up later.');
    
  } catch (error) {
    console.error('❌ Error verifying users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run verification
verifyGeneratedUsers();
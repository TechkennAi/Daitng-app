const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkAfricanUsers() {
  try {
    console.log('🔍 Checking African Military Users...');
    console.log('=' .repeat(50));
    
    // Get all generated users
    const generatedUsers = await prisma.user.findMany({
      where: {
        isGenerated: true
      },
      include: {
        profile: {
          include: {
            militaryProfile: true,
            photos: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    console.log(`📊 Total Generated Users: ${generatedUsers.length}`);
    console.log('');
    
    if (generatedUsers.length === 0) {
      console.log('❌ No generated users found!');
      return;
    }
    
    // Show first 10 users with details
    console.log('👥 Sample of Generated African Military Users:');
    console.log('-'.repeat(50));
    
    generatedUsers.slice(0, 10).forEach((user, index) => {
      const profile = user.profile;
      const military = profile?.militaryProfile;
      
      console.log(`${index + 1}. ${user.name}`);
      console.log(`   📧 Email: ${user.email}`);
      console.log(`   🎂 Age: ${profile?.age || 'N/A'}`);
      console.log(`   📍 Location: ${profile?.location || 'N/A'}`);
      console.log(`   🎖️  Rank: ${military?.rank || 'N/A'}`);
      console.log(`   🪖 Branch: ${military?.branch || 'N/A'}`);
      console.log(`   📸 Photos: ${profile?.photos?.length || 0}`);
      console.log(`   ✅ Generated: ${user.isGenerated ? 'Yes' : 'No'}`);
      console.log('');
    });
    
    // Show country distribution
    const countries = {};
    generatedUsers.forEach(user => {
      const location = user.profile?.location;
      if (location) {
        countries[location] = (countries[location] || 0) + 1;
      }
    });
    
    console.log('🌍 Country Distribution:');
    console.log('-'.repeat(30));
    Object.entries(countries)
      .sort(([,a], [,b]) => b - a)
      .forEach(([country, count]) => {
        console.log(`   ${country}: ${count} users`);
      });
    
    console.log('');
    console.log(`✅ Verification Complete!`);
    console.log(`📈 Total African Military Users: ${generatedUsers.length}`);
    
    if (generatedUsers.length < 50) {
      console.log(`⚠️  Expected 50 users, but found ${generatedUsers.length}`);
    } else {
      console.log(`🎯 Perfect! All 50 users are present.`);
    }
    
  } catch (error) {
    console.error('❌ Error checking users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAfricanUsers();
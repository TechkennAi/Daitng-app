const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testBranchFiltering() {
  try {
    console.log('Testing branch filtering logic...');
    
    // Get some sample profiles with different branch formats
    const profiles = await prisma.profile.findMany({
      include: {
        militaryProfile: true
      },
      take: 20
    });
    
    console.log('\nSample profiles with branches:');
    profiles.forEach((profile, index) => {
      if (profile.militaryProfile) {
        console.log(`${index + 1}. ${profile.firstName} ${profile.lastName} - Branch: "${profile.militaryProfile.branch}"`);
      }
    });
    
    // Test the filtering logic
    const testFilters = ['Nigerian Army', 'Army', 'Nigerian Navy', 'Navy', 'Air Force'];
    
    console.log('\n=== Testing Filter Matches ===');
    testFilters.forEach(filter => {
      console.log(`\nFilter: "${filter}"`);
      const matches = profiles.filter(profile => {
        if (!profile.militaryProfile) return false;
        const branch = profile.militaryProfile.branch;
        
        // Apply the same logic as in the frontend
        const matchesBranch = branch === filter ||
          (filter === "Nigerian Army" && branch === "Army") ||
          (filter === "Army" && branch === "Nigerian Army") ||
          (filter === "Nigerian Navy" && branch === "Navy") ||
          (filter === "Navy" && branch === "Nigerian Navy") ||
          (filter === "Nigerian Air Force" && branch === "Air Force") ||
          (filter === "Air Force" && branch === "Nigerian Air Force");
          
        return matchesBranch;
      });
      
      console.log(`  Matches: ${matches.length}`);
      matches.forEach(match => {
        console.log(`    - ${match.firstName} ${match.lastName} (${match.militaryProfile.branch})`);
      });
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testBranchFiltering();
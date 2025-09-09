// Debug script to check profile modal issue for existing users
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function debugProfileModal() {
  try {
    console.log('=== Debugging Profile Modal Issue ===\n');
    
    // Get all users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        profile: {
          select: {
            age: true,
            location: true,
            bio: true,
            profileCompleted: true
          }
        }
      }
    });
    
    console.log(`Found ${users.length} users:\n`);
    
    users.forEach((user, index) => {
      console.log(`User ${index + 1}:`);
      console.log(`  Email: ${user.email}`);
      console.log(`  Name: ${user.name}`);
      
      if (user.profile) {
        const { age, location, bio, profileCompleted } = user.profile;
        const hasRequiredFields = user.name && age && location && bio;
        
        console.log(`  Profile exists: YES`);
        console.log(`  profileCompleted: ${profileCompleted}`);
        console.log(`  Has required fields: ${hasRequiredFields}`);
        console.log(`  Fields: name=${!!user.name}, age=${!!age}, location=${!!location}, bio=${!!bio}`);
        
        if (hasRequiredFields && !profileCompleted) {
          console.log(`  ⚠️  ISSUE: Profile has all required fields but profileCompleted is false!`);
        } else if (!hasRequiredFields && profileCompleted) {
          console.log(`  ⚠️  ISSUE: Profile missing required fields but profileCompleted is true!`);
        } else if (hasRequiredFields && profileCompleted) {
          console.log(`  ✅ Profile is correctly marked as completed`);
        } else {
          console.log(`  ℹ️  Profile is incomplete (expected for new users)`);
        }
      } else {
        console.log(`  Profile exists: NO`);
        console.log(`  ⚠️  ISSUE: User has no profile record!`);
      }
      
      console.log('');
    });
    
    // Check for users who should have profileCompleted=true but don't
    const problematicUsers = users.filter(user => {
      if (!user.profile) return true; // No profile at all
      const { age, location, bio, profileCompleted } = user.profile;
      const hasRequiredFields = user.name && age && location && bio;
      return hasRequiredFields && !profileCompleted;
    });
    
    if (problematicUsers.length > 0) {
      console.log(`\n🔧 Found ${problematicUsers.length} users that need profileCompleted=true:`);
      problematicUsers.forEach(user => {
        console.log(`  - ${user.email}`);
      });
      
      console.log('\n💡 These users will see the profile completion modal even though their profiles are complete.');
      console.log('   Run the update-existing-profiles.js script to fix this.');
    } else {
      console.log('\n✅ All users have correct profileCompleted status.');
    }
    
  } catch (error) {
    console.error('Error debugging profile modal:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugProfileModal();
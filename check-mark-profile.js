const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkMarkProfile() {
  try {
    const markUser = await prisma.user.findFirst({
      where: { email: 'reilysassy@gmail.com' },
      include: {
        profile: true
      }
    });
    
    console.log('Mark Steward user data:');
    console.log(JSON.stringify(markUser, null, 2));
    
    if (!markUser.profile) {
      console.log('\n❌ Mark Steward has NO profile record!');
    } else {
      console.log('\n✅ Mark Steward has a profile record');
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkMarkProfile();
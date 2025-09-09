const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkData() {
  try {
    const profile = await prisma.profile.findFirst();
    const military = await prisma.militaryProfile.findFirst();
    const interests = await prisma.interest.findMany();
    const traits = await prisma.personalityTrait.findMany();
    
    console.log('Profile:', JSON.stringify(profile, null, 2));
    console.log('Military:', JSON.stringify(military, null, 2));
    console.log('Interests count:', interests.length);
    console.log('Traits count:', traits.length);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkData();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkMatches() {
  try {
    const user1 = await prisma.user.findUnique({
      where: { email: 'devafangideh@gmail.com' }
    });
    
    const user2 = await prisma.user.findUnique({
      where: { email: 'kenafangideh@gmail.com' }
    });
    
    if (!user1 || !user2) {
      console.log('Users not found:', { user1: !!user1, user2: !!user2 });
      return;
    }
    
    console.log('User 1:', user1.name, user1.email);
    console.log('User 2:', user2.name, user2.email);
    
    const matches = await prisma.match.findMany({
      where: {
        OR: [
          { user1Id: user1.id, user2Id: user2.id },
          { user1Id: user2.id, user2Id: user1.id }
        ]
      }
    });
    
    console.log('Match found:', matches.length > 0);
    console.log('Matches:', matches);
    
    // Also check for posts from user2 (kenafangideh)
    const posts = await prisma.post.findMany({
      where: { userId: user2.id },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });
    
    console.log('\nPosts from', user2.name + ':', posts.length);
    posts.forEach((post, index) => {
      console.log(`${index + 1}. "${post.content.substring(0, 50)}..." (${post.createdAt})`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkMatches();
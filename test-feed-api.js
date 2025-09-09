const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testFeedAPI() {
  try {
    // Get devafangideh user (who should see kenafangideh's posts)
    const currentUser = await prisma.user.findUnique({
      where: { email: 'devafangideh@gmail.com' }
    });
    
    if (!currentUser) {
      console.log('Current user not found');
      return;
    }
    
    console.log('Testing feed for:', currentUser.name, currentUser.email);
    
    // Get user's matches (both directions)
    const matches = await prisma.match.findMany({
      where: {
        OR: [
          { user1Id: currentUser.id },
          { user2Id: currentUser.id }
        ]
      },
      select: {
        user1Id: true,
        user2Id: true
      }
    });
    
    console.log('Found matches:', matches.length);
    
    // Extract matched user IDs
    const matchedUserIds = matches.reduce((acc, match) => {
      if (match.user1Id === currentUser.id && !acc.includes(match.user2Id)) {
        acc.push(match.user2Id);
      } else if (match.user2Id === currentUser.id && !acc.includes(match.user1Id)) {
        acc.push(match.user1Id);
      }
      return acc;
    }, []);
    
    console.log('Matched user IDs:', matchedUserIds);
    
    // Get matched users info
    const matchedUsers = await prisma.user.findMany({
      where: {
        id: {
          in: matchedUserIds
        }
      },
      select: {
        id: true,
        name: true,
        email: true
      }
    });
    
    console.log('Matched users:');
    matchedUsers.forEach(user => {
      console.log(`  - ${user.name} (${user.email})`);
    });
    
    // Fetch posts from matched users only
    const posts = await prisma.post.findMany({
      where: {
        userId: {
          in: matchedUserIds
        }
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            profile: {
              select: {
                photos: {
                  where: { isMain: true },
                  select: { url: true }
                },
                militaryProfile: {
                  select: {
                    rank: true,
                    branch: true
                  }
                }
              }
            }
          }
        },
        _count: {
          select: {
            comments: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    console.log('\nPosts in feed:', posts.length);
    posts.forEach((post, index) => {
      console.log(`${index + 1}. "${post.content.substring(0, 50)}..." by ${post.user.name}`);
      console.log(`   Comments: ${post._count.comments}, Created: ${post.createdAt}`);
    });
    
  } catch (error) {
    console.error('Error testing feed API:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testFeedAPI();
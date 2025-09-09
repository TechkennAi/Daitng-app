const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testFeedDirect() {
  try {
    // Get devafangideh user
    const currentUser = await prisma.user.findUnique({
      where: { email: 'devafangideh@gmail.com' }
    });
    
    if (!currentUser) {
      console.log('Current user not found');
      return;
    }
    
    console.log('Testing feed for user:', currentUser.name, currentUser.email);
    
    // Simulate the exact same logic as the feed API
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
    
    if (matchedUserIds.length === 0) {
      console.log('No matched users found - feed will be empty');
      return;
    }
    
    // Fetch posts from matched users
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
      },
      take: 10
    });
    
    console.log('\nPosts found for feed:', posts.length);
    
    if (posts.length > 0) {
      console.log('\nFeed posts:');
      posts.forEach((post, index) => {
        console.log(`${index + 1}. "${post.content.substring(0, 50)}..." by ${post.user.name}`);
        console.log(`   Created: ${post.createdAt}`);
      });
    } else {
      console.log('No posts found from matched users');
    }
    
  } catch (error) {
    console.error('Error testing feed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testFeedDirect();
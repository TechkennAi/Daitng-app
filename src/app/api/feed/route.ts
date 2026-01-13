import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// Cache for feed data
const feedCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 2 * 60 * 1000; // 2 minutes

// GET - Fetch feed posts from matched users only
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Create cache key
    const cacheKey = `feed_${session.user.id}_${page}_${limit}`;
    const cached = feedCache.get(cacheKey);
    
    // Return cached data if valid
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return NextResponse.json(cached.data);
    }

    // Get user's matches (both directions)
    const matches = await prisma.match.findMany({
      where: {
        OR: [
          { user1Id: session.user.id },
          { user2Id: session.user.id }
        ]
      },
      select: {
        user1Id: true,
        user2Id: true
      }
    });

    // Extract matched user IDs, including the current user
    const matchedUserIds = matches.reduce((acc: string[], match) => {
      if (match.user1Id === session.user.id && !acc.includes(match.user2Id)) {
        acc.push(match.user2Id);
      } else if (match.user2Id === session.user.id && !acc.includes(match.user1Id)) {
        acc.push(match.user1Id);
      }
      return acc;
    }, [session.user.id]);

    // Fetch posts from matched users and current user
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
        postLikes: {
          where: {
            userId: session.user.id
          },
          select: {
            userId: true
          }
        },
        _count: {
          select: {
            comments: true,
            postLikes: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip,
      take: limit + 1 // Take one extra to check if there are more
    });

    const hasMore = posts.length > limit;
    const postsToReturn = hasMore ? posts.slice(0, limit) : posts;

    const formattedPosts = postsToReturn.map(post => ({
      id: post.id,
      content: post.content,
      imageUrl: post.imageUrl,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
      comments: post._count.comments,
      likes: post._count.postLikes,
      isLiked: post.postLikes.length > 0,
      user: {
        id: post.user.id,
        name: post.user.name,
        avatar: post.user.profile?.photos?.[0]?.url || null,
        rank: post.user.profile?.militaryProfile?.rank || null,
        branch: post.user.profile?.militaryProfile?.branch || null
      }
    }));

    const response = {
      posts: formattedPosts,
      hasMore,
      totalMatches: matchedUserIds.length,
      page,
      limit
    };

    // Cache the response
    feedCache.set(cacheKey, { data: response, timestamp: Date.now() });

    // Clean up old cache entries
    if (feedCache.size > 100) {
      const oldestKey = Array.from(feedCache.keys())[0];
      feedCache.delete(oldestKey);
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching feed:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
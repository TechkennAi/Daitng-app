import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface RouteParams {
  params: {
    userId: string;
  };
}

// GET /api/public-profile/[userId]/posts - Get posts for a user's public profile
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { userId } = params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Fetch user's posts
    const posts = await prisma.post.findMany({
      where: {
        userId: userId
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
      likesCount: post._count.postLikes,
      commentsCount: post._count.comments,
      user: {
        id: post.user.id,
        name: post.user.name,
        avatar: post.user.profile?.photos?.[0]?.url || null,
        rank: post.user.profile?.militaryProfile?.rank || null,
        branch: post.user.profile?.militaryProfile?.branch || null
      }
    }));

    return NextResponse.json({
      posts: formattedPosts,
      hasMore,
      currentPage: page,
      totalPosts: await prisma.post.count({ where: { userId } })
    });

  } catch (error) {
    console.error('Error fetching user posts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch posts' },
      { status: 500 }
    );
  }
}
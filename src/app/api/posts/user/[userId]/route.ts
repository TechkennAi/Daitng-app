import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const session = await auth();
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { userId } = params;

    // Get current user from database
    const currentUser = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if the target user exists
    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        image: true
      }
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'Target user not found' }, { status: 404 });
    }

    // Check if users are matched (for privacy)
    const match = await prisma.match.findUnique({
      where: {
        user1Id_user2Id: {
          user1Id: currentUser.id < userId ? currentUser.id : userId,
          user2Id: currentUser.id < userId ? userId : currentUser.id,
        },
      },
    });

    // Allow viewing own posts or matched users' posts
    const canViewPosts = currentUser.id === userId || !!match;

    if (!canViewPosts) {
      return NextResponse.json({ error: 'Not authorized to view these posts' }, { status: 403 });
    }

    // Get user's posts with likes and comments count
    const posts = await prisma.post.findMany({
      where: { userId: userId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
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
          where: { userId: currentUser.id },
          select: { id: true }
        },
        _count: {
          select: {
            postLikes: true,
            comments: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Format posts for frontend
    const formattedPosts = posts.map(post => ({
      id: post.id,
      content: post.content,
      imageUrl: post.imageUrl,
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString(),
      likes: post._count.postLikes,
      comments: post._count.comments,
      isLiked: post.postLikes.length > 0,
      user: {
        id: post.user.id,
        name: post.user.name || 'Unknown User',
        avatar: post.user.image || post.user.profile?.photos?.[0]?.url,
        rank: post.user.profile?.militaryProfile?.rank,
        branch: post.user.profile?.militaryProfile?.branch
      }
    }));

    return NextResponse.json({ posts: formattedPosts });
  } catch (error) {
    console.error('Error fetching user posts:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
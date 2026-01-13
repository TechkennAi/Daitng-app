import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// POST /api/military-hub/posts/[postId]/likes - Like/Unlike a post
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { postId } = await params;

    // Get user
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { subscription: true, paystackSubscription: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const now = new Date();
    const isProActive = user.subscription
      ? user.subscription.isActive &&
        user.subscription.status === 'active' &&
        new Date(user.subscription.endDate) > now
      : user.paystackSubscription
        ? user.paystackSubscription.status === 'active' &&
          new Date(user.paystackSubscription.currentPeriodEnd) > now
        : false;

    if (!isProActive) {
      return NextResponse.json({ error: 'Pro subscription required' }, { status: 403 });
    }

    // Check if post exists and user has access
    const post = await prisma.groupPost.findUnique({
      where: { id: postId },
      include: {
        group: {
          include: {
            members: {
              where: { userId: user.id }
            }
          }
        }
      }
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Allow liking/unliking if the group is public OR the user is a member
    const isMember = post.group.members.length > 0;
    const canLike = post.group.isPublic || isMember;
    if (!canLike) {
      return NextResponse.json(
        { error: 'Access denied. Join this private group to like posts.' },
        { status: 403 }
      );
    }

    // Check if user already liked the post
    const existingLike = await prisma.groupPostLike.findUnique({
      where: {
        postId_userId: {
          postId,
          userId: user.id
        }
      }
    });

    let liked = false;
    let likesCount = 0;

    if (existingLike) {
      // Unlike the post
      await prisma.groupPostLike.delete({
        where: {
          postId_userId: {
            postId,
            userId: user.id
          }
        }
      });

      // Update likes count
      const updatedPost = await prisma.groupPost.update({
        where: { id: postId },
        data: {
          likesCount: {
            decrement: 1
          }
        },
        select: { likesCount: true }
      });

      likesCount = updatedPost.likesCount;
      liked = false;
    } else {
      // Like the post
      await prisma.groupPostLike.create({
        data: {
          postId,
          userId: user.id
        }
      });

      // Update likes count
      const updatedPost = await prisma.groupPost.update({
        where: { id: postId },
        data: {
          likesCount: {
            increment: 1
          }
        },
        select: { likesCount: true }
      });

      likesCount = updatedPost.likesCount;
      liked = true;

      // Notify post author about the like (non-blocking)
      try {
        if (post.userId && post.userId !== user.id) {
          await prisma.notification.create({
            data: {
              userId: post.userId,
              type: 'like',
              title: 'New like on your post',
              message: `${user.name ?? user.email} liked your post`,
              data: JSON.stringify({ senderId: user.id, senderName: user.name ?? null, postId, postType: 'group_post' })
            }
          });
        }
      } catch (e) {
        console.warn('Notification creation failed:', e);
      }
    }

    return NextResponse.json({
      liked,
      likesCount,
      message: liked ? 'Post liked' : 'Post unliked'
    });
  } catch (error) {
    console.error('Error toggling post like:', error);
    return NextResponse.json(
      { error: 'Failed to toggle like' },
      { status: 500 }
    );
  }
}

// GET /api/military-hub/posts/[postId]/likes - Get users who liked the post
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { postId } = await params;

    // Check if post exists and user has access
    const post = await prisma.groupPost.findUnique({
      where: { id: postId },
      include: {
        group: {
          include: {
            members: {
              where: {
                user: { email: session.user.email }
              }
            }
          }
        }
      }
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Check access (public group or member)
    const isMember = post.group.members.length > 0;
    if (!post.group.isPublic && !isMember) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Get likes
    const likes = await prisma.groupPostLike.findMany({
      where: { postId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ likes });
  } catch (error) {
    console.error('Error fetching post likes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch likes' },
      { status: 500 }
    );
  }
}

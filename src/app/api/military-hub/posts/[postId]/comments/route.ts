import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// GET /api/military-hub/posts/[postId]/comments - Get comments for a post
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

    const proUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { subscription: true, paystackSubscription: true },
    });

    if (!proUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const now = new Date();
    const isProActive = proUser.subscription
      ? proUser.subscription.isActive &&
        proUser.subscription.status === 'active' &&
        new Date(proUser.subscription.endDate) > now
      : proUser.paystackSubscription
        ? proUser.paystackSubscription.status === 'active' &&
          new Date(proUser.paystackSubscription.currentPeriodEnd) > now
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

    // Get comments
    const comments = await prisma.groupPostComment.findMany({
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
      orderBy: { createdAt: 'asc' }
    });

    return NextResponse.json({ comments });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comments' },
      { status: 500 }
    );
  }
}

// POST /api/military-hub/posts/[postId]/comments - Add a comment to a post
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
    const body = await request.json();
    const { content } = body;

    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { error: 'Comment content is required' },
        { status: 400 }
      );
    }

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

    // Allow commenting if the group is public OR the user is a member
    const isMember = post.group.members.length > 0;
    const canComment = post.group.isPublic || isMember;
    if (!canComment) {
      return NextResponse.json(
        { error: 'Access denied. Join this private group to comment.' },
        { status: 403 }
      );
    }

    // Create the comment
    const comment = await prisma.groupPostComment.create({
      data: {
        postId,
        userId: user.id,
        content: content.trim()
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        }
      }
    });

    // Notify post author about the comment (non-blocking)
    try {
      if (post.userId && post.userId !== user.id) {
        await prisma.notification.create({
          data: {
            userId: post.userId,
            type: 'comment',
            title: 'New comment on your post',
            message: `${user.name ?? user.email} commented: "${content.trim().slice(0, 100)}"`,
            data: JSON.stringify({ senderId: user.id, senderName: user.name ?? null, postId, postType: 'group_post' })
          }
        });
      }
    } catch (e) {
      console.warn('Notification creation failed:', e);
    }

    return NextResponse.json({ comment }, { status: 201 });
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json(
      { error: 'Failed to create comment' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// GET /api/military-hub/posts/[postId] - Fetch a single post with access checks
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

    const post = await prisma.groupPost.findUnique({
      where: { id: postId },
      include: {
        group: {
          include: {
            members: {
              where: {
                userId: session.user.id
              }
            },
            _count: true
          }
        },
        user: { select: { id: true, name: true, email: true, image: true } },
        likes: { where: { userId: session.user.id }, select: { userId: true } },
        comments: {
          include: { user: { select: { id: true, name: true, email: true, image: true } } },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const isMember = post.group.members.length > 0;
    if (!post.group.isPublic && !isMember) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const formatted = {
      id: post.id,
      content: post.content,
      imageUrl: post.imageUrl || null,
      createdAt: post.createdAt,
      likesCount: post.likesCount,
      liked: post.likes.length > 0,
      owned: post.user.id === session.user.id,
      user: post.user,
      comments: post.comments
    };

    return NextResponse.json({ post: formatted });
  } catch (error) {
    console.error('Error fetching post:', error);
    return NextResponse.json({ error: 'Failed to fetch post' }, { status: 500 });
  }
}

// PATCH /api/military-hub/posts/[postId] - Update a post (content or imageUrl) by owner
export async function PATCH(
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

    const body = await request.json();
    const { content, imageUrl } = body;

    // Find post
    const post = await prisma.groupPost.findUnique({
      where: { id: postId },
      select: { id: true, userId: true }
    });
    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Only owner can edit
    if (post.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Update fields provided
    const data: { content?: string; imageUrl?: string | null } = {};
    if (typeof content === 'string') {
      const trimmed = content.trim();
      if (trimmed.length === 0) {
        return NextResponse.json({ error: 'Content cannot be empty' }, { status: 400 });
      }
      data.content = trimmed;
    }
    if (imageUrl !== undefined) {
      // Allow null to remove image
      data.imageUrl = imageUrl || null;
    }

    const updated = await prisma.groupPost.update({
      where: { id: postId },
      data,
      include: {
        user: { select: { id: true, name: true, email: true, image: true } },
        comments: {
          include: { user: { select: { id: true, name: true, email: true, image: true } } },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    return NextResponse.json({ post: updated });
  } catch (error) {
    console.error('Error updating post:', error);
    return NextResponse.json({ error: 'Failed to update post' }, { status: 500 });
  }
}

// DELETE /api/military-hub/posts/[postId] - Delete a post by owner
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { postId } = await params;

    // Find post
    const post = await prisma.groupPost.findUnique({
      where: { id: postId },
      select: { id: true, userId: true }
    });
    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Only owner can delete
    if (post.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Delete related likes/comments first to avoid FK issues (if not cascaded)
    await prisma.groupPostComment.deleteMany({ where: { postId } });
    await prisma.groupPostLike.deleteMany({ where: { postId } });

    // Delete post
    await prisma.groupPost.delete({ where: { id: postId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting post:', error);
    return NextResponse.json({ error: 'Failed to delete post' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

interface RouteParams {
  params: Promise<{
    postId: string;
  }>;
}

// POST - Like a post
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { postId } = await params;

    // Check if post exists
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, userId: true }
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Check if already liked
    const existingLike = await prisma.postLike.findUnique({
      where: {
        postId_userId: {
          postId: postId,
          userId: session.user.id
        }
      }
    });

    if (existingLike) {
      return NextResponse.json({ error: 'Post already liked' }, { status: 400 });
    }

    // Create like
    await prisma.postLike.create({
      data: {
        userId: session.user.id,
        postId: postId
      }
    });

    // Create notification if not self-like
    if (post.userId !== session.user.id) {
      try {
        await prisma.notification.create({
          data: {
            userId: post.userId,
            type: 'like',
            title: `${session.user.name || 'Someone'} liked your post`,
            message: 'Your post received a new like!',
            data: JSON.stringify({
              postId,
              senderId: session.user.id
            })
          }
        });
      } catch (error) {
        console.error('Error creating like notification:', error);
        // Don't fail the request if notification fails
      }
    }

    // Get updated like count
    const likeCount = await prisma.postLike.count({
      where: { postId: postId }
    });

    return NextResponse.json({ 
      message: 'Post liked successfully',
      likeCount,
      isLiked: true
    });
  } catch (error) {
    console.error('Error liking post:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE - Unlike a post
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { postId } = await params;

    // Check if like exists
    const existingLike = await prisma.postLike.findUnique({
      where: {
        postId_userId: {
          postId: postId,
          userId: session.user.id
        }
      }
    });

    if (!existingLike) {
      return NextResponse.json({ error: 'Post not liked' }, { status: 400 });
    }

    // Remove like
    await prisma.postLike.delete({
      where: {
        postId_userId: {
          postId: postId,
          userId: session.user.id
        }
      }
    });

    // Get updated like count
    const likeCount = await prisma.postLike.count({
      where: { postId: postId }
    });

    return NextResponse.json({ 
      message: 'Post unliked successfully',
      likeCount,
      isLiked: false
    });
  } catch (error) {
    console.error('Error unliking post:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
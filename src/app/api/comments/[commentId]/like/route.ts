import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

interface RouteParams {
  params: Promise<{
    commentId: string;
  }>;
}

// POST - Like/Unlike a comment
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { commentId } = await params;

    // Check if comment exists
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      include: {
        post: {
          select: {
            id: true
          }
        }
      }
    });

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    // Check if already liked
    const existingLike = await prisma.commentLike.findUnique({
      where: {
        commentId_userId: {
          commentId,
          userId: session.user.id
        }
      }
    });

    if (existingLike) {
      // Unlike
      await prisma.commentLike.delete({
        where: {
          id: existingLike.id
        }
      });
    } else {
      // Like
      await prisma.commentLike.create({
        data: {
          commentId,
          userId: session.user.id
        }
      });

      // Create notification for comment owner if not self-like
      if (comment.userId !== session.user.id) {
        try {
          await prisma.notification.create({
            data: {
              userId: comment.userId,
              type: 'comment_like',
              title: `${session.user.name || 'Someone'} liked your comment`,
              message: comment.content.length > 50 ? `${comment.content.substring(0, 50)}...` : comment.content,
              data: JSON.stringify({
                postId: comment.postId,
                commentId: comment.id,
                senderId: session.user.id
              })
            }
          });
        } catch (error) {
          console.error('Error creating comment like notification:', error);
        }
      }
    }

    // Get updated like count
    const likesCount = await prisma.commentLike.count({
      where: { commentId }
    });

    return NextResponse.json({
      isLiked: !existingLike,
      likes: likesCount
    });
  } catch (error) {
    console.error('Error toggling comment like:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

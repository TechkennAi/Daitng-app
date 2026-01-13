import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

interface RouteParams {
  params: Promise<{
    postId: string;
  }>;
}

// GET - Fetch comments for a post
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { postId } = await params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    // Check if post exists
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true }
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const comments = await prisma.comment.findMany({
      where: {
        postId: postId,
        parentId: null // Only fetch top-level comments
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
                }
              }
            }
          }
        },
        _count: {
          select: {
            likes: true,
            replies: true
          }
        },
        likes: {
          where: {
            userId: session.user.id
          },
          select: {
            userId: true
          }
        },
        replies: {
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
                    }
                  }
                }
              }
            },
            _count: {
              select: {
                likes: true
              }
            },
            likes: {
              where: {
                userId: session.user.id
              },
              select: {
                userId: true
              }
            }
          },
          orderBy: {
            createdAt: 'asc'
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      },
      skip,
      take: limit
    });

    const formattedComments = comments.map(comment => ({
      ...comment,
      isLiked: comment.likes.length > 0,
      likes: comment._count.likes,
      repliesCount: comment._count.replies,
      user: {
        ...comment.user,
        avatar: comment.user.profile?.photos?.[0]?.url || null
      },
      replies: comment.replies.map(reply => ({
        ...reply,
        isLiked: reply.likes.length > 0,
        likes: reply._count.likes,
        user: {
          ...reply.user,
          avatar: reply.user.profile?.photos?.[0]?.url || null
        }
      }))
    }));

    return NextResponse.json({ comments: formattedComments });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST - Add a comment to a post
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { postId } = await params;
    const { content, parentId } = await request.json();

    if (!content?.trim()) {
      return NextResponse.json({ error: 'Comment content is required' }, { status: 400 });
    }

    // Check if post exists
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, userId: true }
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Check if parent comment exists if parentId is provided
    let parentComment = null;
    if (parentId) {
      parentComment = await prisma.comment.findUnique({
        where: { id: parentId },
        select: { id: true, userId: true }
      });

      if (!parentComment) {
        return NextResponse.json({ error: 'Parent comment not found' }, { status: 404 });
      }
    }

    const comment = await prisma.comment.create({
      data: {
        content: content.trim(),
        userId: session.user.id,
        postId: postId,
        parentId: parentId || null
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
                }
              }
            }
          }
        }
      }
    });

    // Create notification if not self-comment
    if (post.userId !== session.user.id && !parentId) {
      try {
        await prisma.notification.create({
          data: {
            userId: post.userId,
            type: 'comment',
            title: `${session.user.name || 'Someone'} commented on your post`,
            message: content.length > 50 ? `${content.substring(0, 50)}...` : content,
            data: JSON.stringify({
              postId,
              senderId: session.user.id
            })
          }
        });
      } catch (error) {
        console.error('Error creating comment notification:', error);
      }
    }

    // Create notification for parent comment author if reply
    if (parentId && parentComment && parentComment.userId !== session.user.id) {
      try {
        await prisma.notification.create({
          data: {
            userId: parentComment.userId,
            type: 'comment_reply',
            title: `${session.user.name || 'Someone'} replied to your comment`,
            message: content.length > 50 ? `${content.substring(0, 50)}...` : content,
            data: JSON.stringify({
              postId,
              commentId: parentId,
              senderId: session.user.id
            })
          }
        });
      } catch (error) {
        console.error('Error creating reply notification:', error);
      }
    }

    const formattedComment = {
      ...comment,
      isLiked: false,
      likes: 0,
      repliesCount: 0,
      replies: [],
      user: {
        ...comment.user,
        avatar: comment.user.profile?.photos?.[0]?.url || null
      }
    };

    // Get updated comment count
    const commentCount = await prisma.comment.count({
      where: { postId: postId }
    });

    return NextResponse.json({ 
      comment: formattedComment,
      commentCount
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE - Delete a comment
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { postId } = params;
    const { searchParams } = new URL(request.url);
    const commentId = searchParams.get('commentId');

    if (!commentId) {
      return NextResponse.json({ error: 'Comment ID is required' }, { status: 400 });
    }

    // Check if comment exists and belongs to user
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { userId: true, postId: true }
    });

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    if (comment.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (comment.postId !== postId) {
      return NextResponse.json({ error: 'Comment does not belong to this post' }, { status: 400 });
    }

    // Delete comment
    await prisma.comment.delete({
      where: { id: commentId }
    });

    // Get updated comment count
    const commentCount = await prisma.comment.count({
      where: { postId: postId }
    });

    return NextResponse.json({ 
      message: 'Comment deleted successfully',
      commentCount
    });
  } catch (error) {
    console.error('Error deleting comment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
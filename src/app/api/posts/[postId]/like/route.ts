import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

interface RouteParams {
  params: {
    postId: string;
  };
}

// POST - Like a post
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { postId } = params;

    // Check if post exists
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true }
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Check if already liked
    const existingLike = await prisma.postLike.findUnique({
      where: {
        userId_postId: {
          userId: session.user.id,
          postId: postId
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

    const { postId } = params;

    // Check if like exists
    const existingLike = await prisma.postLike.findUnique({
      where: {
        userId_postId: {
          userId: session.user.id,
          postId: postId
        }
      }
    });

    if (!existingLike) {
      return NextResponse.json({ error: 'Post not liked' }, { status: 400 });
    }

    // Remove like
    await prisma.postLike.delete({
      where: {
        userId_postId: {
          userId: session.user.id,
          postId: postId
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
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get user's posts with likes and comments count
    const posts = await prisma.post.findMany({
      where: { userId: user.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true
          }
        },
        postLikes: {
          where: { userId: user.id },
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
        avatar: post.user.image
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
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// GET - Fetch user's posts
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || session.user.id;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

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
                }
              }
            }
          }
        },
        postLikes: {
          where: {
            userId: session.user.id
          },
          select: {
            userId: true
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
      take: limit
    });

    const formattedPosts = posts.map(post => ({
      ...post,
      comments: post._count.comments,
      likes: post._count.postLikes,
      isLiked: post.postLikes.length > 0,
      user: {
        ...post.user,
        avatar: post.user.profile?.photos?.[0]?.url || null
      }
    }));

    return NextResponse.json({ posts: formattedPosts });
  } catch (error) {
    console.error('Error fetching posts:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST - Create a new post
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const content = formData.get('content') as string;
    const imageFile = formData.get('image') as File | null;

    if (!content?.trim()) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    let imageUrl = null;

    // Handle image upload if provided
    if (imageFile && imageFile.size > 0) {
      try {
        const bytes = await imageFile.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Generate unique filename
        const fileExtension = imageFile.name.split('.').pop() || 'jpg';
        const fileName = `post_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExtension}`;
        const filePath = `public/uploads/${fileName}`;

        // Ensure uploads directory exists
        const { writeFile, mkdir } = await import('fs/promises');
        const { join } = await import('path');
        const uploadsDir = join(process.cwd(), 'public/uploads');
        
        try {
          await mkdir(uploadsDir, { recursive: true });
        } catch (err) {
          // Directory might already exist
        }

        // Save file
        await writeFile(join(process.cwd(), filePath), buffer);
        imageUrl = `/uploads/${fileName}`;
      } catch (uploadError) {
        console.error('Error uploading image:', uploadError);
        // Continue without image if upload fails
      }
    }

    const post = await prisma.post.create({
      data: {
        content: content.trim(),
        imageUrl,
        userId: session.user.id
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
            postLikes: true,
            comments: true
          }
        }
      }
    });

    const formattedPost = {
      ...post,
      comments: post._count.comments,
      likes: post._count.postLikes,
      isLiked: false,
      user: {
        ...post.user,
        avatar: post.user.profile?.photos?.[0]?.url || null
      }
    };

    return NextResponse.json({ post: formattedPost }, { status: 201 });
  } catch (error) {
    console.error('Error creating post:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE - Delete a post
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const postId = searchParams.get('postId');

    if (!postId) {
      return NextResponse.json({ error: 'Post ID is required' }, { status: 400 });
    }

    // Check if post exists and belongs to user
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { userId: true }
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    if (post.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Delete post and related data (cascade delete)
    await prisma.post.delete({
      where: { id: postId }
    });

    return NextResponse.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Error deleting post:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
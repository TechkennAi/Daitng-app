import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/auth';
import { prisma } from '@/lib/prisma';

// GET /api/stories - Get all active stories (not expired)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    
    // Get all active stories from users
    const stories = await prisma.story.findMany({
      where: {
        expiresAt: {
          gt: now // Only get stories that haven't expired
        }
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
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Group stories by user
    const groupedStories = stories.reduce((acc, story) => {
      const userId = story.userId;
      if (!acc[userId]) {
        acc[userId] = {
          user: {
            id: story.user.id,
            name: story.user.name,
            avatar: story.user.profile?.photos?.[0]?.url || null
          },
          stories: []
        };
      }
      acc[userId].stories.push({
        id: story.id,
        mediaUrl: story.mediaUrl,
        mediaType: story.mediaType,
        caption: story.caption,
        createdAt: story.createdAt,
        expiresAt: story.expiresAt
      });
      return acc;
    }, {} as any);

    return NextResponse.json({
      userStories: Object.values(groupedStories)
    });

  } catch (error) {
    console.error('Error fetching stories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stories' },
      { status: 500 }
    );
  }
}

// POST /api/stories - Create a new story
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { mediaUrl, mediaType, caption } = await request.json();

    if (!mediaUrl || !mediaType) {
      return NextResponse.json(
        { error: 'Media URL and type are required' },
        { status: 400 }
      );
    }

    if (!['image', 'video'].includes(mediaType)) {
      return NextResponse.json(
        { error: 'Media type must be either "image" or "video"' },
        { status: 400 }
      );
    }

    // Set expiry to 24 hours from now
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    const story = await prisma.story.create({
      data: {
        userId: session.user.id,
        mediaUrl,
        mediaType,
        caption: caption || null,
        expiresAt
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

    return NextResponse.json({
      id: story.id,
      mediaUrl: story.mediaUrl,
      mediaType: story.mediaType,
      caption: story.caption,
      createdAt: story.createdAt,
      expiresAt: story.expiresAt,
      user: {
        id: story.user.id,
        name: story.user.name,
        avatar: story.user.profile?.photos?.[0]?.url || null
      }
    });

  } catch (error) {
    console.error('Error creating story:', error);
    return NextResponse.json(
      { error: 'Failed to create story' },
      { status: 500 }
    );
  }
}

// DELETE /api/stories - Clean up expired stories (can be called by cron job)
export async function DELETE(request: NextRequest) {
  try {
    const now = new Date();
    
    const deletedStories = await prisma.story.deleteMany({
      where: {
        expiresAt: {
          lt: now // Delete stories that have expired
        }
      }
    });

    return NextResponse.json({
      message: `Deleted ${deletedStories.count} expired stories`
    });

  } catch (error) {
    console.error('Error deleting expired stories:', error);
    return NextResponse.json(
      { error: 'Failed to delete expired stories' },
      { status: 500 }
    );
  }
}
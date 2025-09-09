import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/auth';
import { prisma } from '@/lib/prisma';

interface RouteParams {
  params: {
    storyId: string;
  };
}

// DELETE /api/stories/[storyId] - Delete a specific story
export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { storyId } = params;

    // Check if story exists and belongs to the user
    const story = await prisma.story.findUnique({
      where: { id: storyId },
      select: { userId: true }
    });

    if (!story) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 });
    }

    if (story.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Delete the story
    await prisma.story.delete({
      where: { id: storyId }
    });

    return NextResponse.json({ message: 'Story deleted successfully' });

  } catch (error) {
    console.error('Error deleting story:', error);
    return NextResponse.json(
      { error: 'Failed to delete story' },
      { status: 500 }
    );
  }
}

// GET /api/stories/[storyId] - Get a specific story
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { storyId } = params;
    const now = new Date();

    const story = await prisma.story.findUnique({
      where: { 
        id: storyId,
        expiresAt: {
          gt: now // Only get if not expired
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
      }
    });

    if (!story) {
      return NextResponse.json({ error: 'Story not found or expired' }, { status: 404 });
    }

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
    console.error('Error fetching story:', error);
    return NextResponse.json(
      { error: 'Failed to fetch story' },
      { status: 500 }
    );
  }
}
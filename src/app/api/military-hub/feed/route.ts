import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// GET /api/military-hub/feed - Aggregated feed across accessible groups
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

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

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Accessible posts: public groups OR groups where the user is a member
    const posts = await prisma.groupPost.findMany({
      where: {
        OR: [
          { group: { isPublic: true } },
          { group: { members: { some: { userId: session.user.id } } } }
        ]
      },
      include: {
        group: {
          select: { id: true, name: true, isPublic: true }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            profile: {
              select: {
                photos: {
                  where: { isMain: true },
                  orderBy: { createdAt: 'asc' },
                  take: 1,
                  select: { url: true }
                }
              }
            }
          }
        },
        // Only include whether current user liked the post; counts come from likesCount
        likes: {
          where: { userId: session.user.id },
          select: { userId: true }
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
                profile: {
                  select: {
                    photos: {
                      where: { isMain: true },
                      orderBy: { createdAt: 'asc' },
                      take: 1,
                      select: { url: true }
                    }
                  }
                }
              }
            }
          },
          orderBy: { createdAt: 'asc' }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    });

    const totalPosts = await prisma.groupPost.count({
      where: {
        OR: [
          { group: { isPublic: true } },
          { group: { members: { some: { userId: session.user.id } } } }
        ]
      }
    });

    const mapUser = (u: any) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      image: u.image ?? u.profile?.photos?.[0]?.url ?? null
    });

    const formatted = posts.map((p) => ({
      id: p.id,
      content: p.content,
      imageUrl: p.imageUrl || null,
      createdAt: p.createdAt,
      likesCount: p.likesCount,
      liked: p.likes.length > 0,
      user: mapUser(p.user),
      group: p.group,
      comments: p.comments.map((c: any) => ({
        id: c.id,
        content: c.content,
        createdAt: c.createdAt,
        user: mapUser(c.user)
      }))
    }));

    return NextResponse.json({
      posts: formatted,
      pagination: {
        page,
        limit,
        totalPosts,
        totalPages: Math.ceil(totalPosts / limit),
        hasNext: page * limit < totalPosts,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching military hub feed:', error);
    return NextResponse.json(
      { error: 'Failed to fetch feed' },
      { status: 500 }
    );
  }
}

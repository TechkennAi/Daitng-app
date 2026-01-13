import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

async function ensureGlobalFeedGroup() {
  // Ensures a single public group named "Global Feed" exists; returns its id
  let group = await prisma.militaryGroup.findFirst({
    where: { name: 'Global Feed' }
  });
  if (!group) {
    // Create a public Global Feed group owned by the first user (or system)
    // We cannot assume a system user; create as public with no creator linkage if needed
    // Fallback: set createdById to null if schema permits, else pick any existing user
    const anyUser = await prisma.user.findFirst();
    group = await prisma.militaryGroup.create({
      data: {
        name: 'Global Feed',
        description: 'Global posts visible to everyone in the Military Hub',
        isPublic: true,
        createdById: anyUser ? anyUser.id : undefined
      }
    });
  }
  return group.id;
}

// GET /api/military-hub/global-feed - Get posts in the Global Feed group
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

    const globalId = await ensureGlobalFeedGroup();

    const posts = await prisma.groupPost.findMany({
      where: { groupId: globalId },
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
        },
        likes: { where: { userId: session.user.id }, select: { userId: true } },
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

    const totalPosts = await prisma.groupPost.count({ where: { groupId: globalId } });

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
      owned: p.user.id === session.user.id,
      user: mapUser(p.user),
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
    console.error('Error fetching global feed:', error);
    return NextResponse.json({ error: 'Failed to fetch global feed' }, { status: 500 });
  }
}

// POST /api/military-hub/global-feed - Create a new post in Global Feed
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { content, imageUrl } = body;
    if (!content || content.trim().length === 0) {
      return NextResponse.json({ error: 'Post content is required' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const globalId = await ensureGlobalFeedGroup();

    const post = await prisma.groupPost.create({
      data: {
        groupId: globalId,
        userId: user.id,
        content: content.trim(),
        imageUrl
      },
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
      }
    });

    const mapUser = (u: any) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      image: u.image ?? u.profile?.photos?.[0]?.url ?? null
    });

    const formattedPost = {
      id: post.id,
      content: post.content,
      imageUrl: post.imageUrl || null,
      createdAt: post.createdAt,
      likesCount: post.likesCount,
      liked: false,
      owned: true,
      user: mapUser(post.user),
      comments: post.comments.map((c: any) => ({
        id: c.id,
        content: c.content,
        createdAt: c.createdAt,
        user: mapUser(c.user)
      }))
    };

    return NextResponse.json({ post: formattedPost }, { status: 201 });
  } catch (error) {
    console.error('Error creating global post:', error);
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 });
  }
}

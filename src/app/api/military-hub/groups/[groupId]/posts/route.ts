import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// GET /api/military-hub/groups/[groupId]/posts - Get posts in a group
export async function GET(
  request: NextRequest,
  { params }: { params: { groupId: string } }
) {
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

    const { groupId } = params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Check if group exists and user has access
    const group = await prisma.militaryGroup.findUnique({
      where: { id: groupId },
      include: {
        members: {
          where: {
            user: { email: session.user.email }
          }
        }
      }
    });

    if (!group) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    }

    // Check access (public group or member)
    const isMember = group.members.length > 0;
    if (!group.isPublic && !isMember) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Get posts with pagination
    const posts = await prisma.groupPost.findMany({
      where: { groupId },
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
        likes: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true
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
        },
        _count: {
          select: {
            likes: true,
            comments: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    });

    // Get total count for pagination
    const totalPosts = await prisma.groupPost.count({
      where: { groupId }
    });

    const totalPages = Math.ceil(totalPosts / limit);

    const mapUser = (u: any) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      image: u.image ?? u.profile?.photos?.[0]?.url ?? null
    });

    const formattedPosts = posts.map((p: any) => ({
      id: p.id,
      content: p.content,
      imageUrl: p.imageUrl || null,
      createdAt: p.createdAt,
      likesCount: p.likesCount,
      user: mapUser(p.user),
      likes: p.likes,
      comments: p.comments.map((c: any) => ({
        id: c.id,
        content: c.content,
        createdAt: c.createdAt,
        user: mapUser(c.user)
      })),
      _count: p._count
    }));

    return NextResponse.json({
      posts: formattedPosts,
      pagination: {
        page,
        limit,
        totalPosts,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching group posts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch posts' },
      { status: 500 }
    );
  }
}

// POST /api/military-hub/groups/[groupId]/posts - Create a new post in group
export async function POST(
  request: NextRequest,
  { params }: { params: { groupId: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { groupId } = params;
    const body = await request.json();
    const { content, imageUrl } = body;

    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { error: 'Post content is required' },
        { status: 400 }
      );
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check group visibility and membership. Allow posting if group is public OR the user is a member.
    const group = await prisma.militaryGroup.findUnique({
      where: { id: groupId },
      select: { isPublic: true }
    });

    if (!group) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    }

    const membership = await prisma.groupMember.findUnique({
      where: {
        groupId_userId: {
          groupId,
          userId: user.id
        }
      }
    });

    const canPost = group.isPublic || !!membership;
    if (!canPost) {
      return NextResponse.json(
        { error: 'Access denied. Join this private group to post.' },
        { status: 403 }
      );
    }

    // Create the post
    const post = await prisma.groupPost.create({
      data: {
        groupId,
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
            image: true
          }
        },
        likes: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true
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
                image: true
              }
            }
          },
          orderBy: { createdAt: 'asc' }
        },
        _count: {
          select: {
            likes: true,
            comments: true
          }
        }
      }
    });

    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    console.error('Error creating group post:', error);
    return NextResponse.json(
      { error: 'Failed to create post' },
      { status: 500 }
    );
  }
}

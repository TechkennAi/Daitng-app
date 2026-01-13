import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// GET /api/military-hub/groups - Get all public groups or user's groups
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
    const myGroups = searchParams.get('my') === 'true';
    const branch = searchParams.get('branch');
    const category = searchParams.get('category');

    let whereClause: any = {};

    if (myGroups) {
      // Get groups where user is a member
      const userGroups = await prisma.militaryGroup.findMany({
        where: {
          members: {
            some: {
              user: { email: session.user.email }
            }
          }
        },
        include: {
          createdBy: {
            select: { id: true, name: true, email: true }
          },
          members: {
            include: {
              user: {
                select: { id: true, name: true, email: true }
              }
            }
          },
          _count: {
            select: {
              members: true,
              posts: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
      
      return NextResponse.json({ groups: userGroups });
    }

    // Filter for public groups
    whereClause.isPublic = true;
    
    if (branch) {
      whereClause.branch = branch;
    }
    
    if (category) {
      whereClause.category = category;
    }

    const groups = await prisma.militaryGroup.findMany({
      where: whereClause,
      include: {
        createdBy: {
          select: { id: true, name: true, email: true }
        },
        _count: {
          select: {
            members: true,
            posts: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ groups });
  } catch (error) {
    console.error('Error fetching groups:', error);
    return NextResponse.json(
      { error: 'Failed to fetch groups' },
      { status: 500 }
    );
  }
}

// POST /api/military-hub/groups - Create a new group
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, description, branch, category, imageUrl, isPublic = true } = body;

    if (!name || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'Group name is required' },
        { status: 400 }
      );
    }

    // Get user ID
    const userId = session.user.id;

    // Create the group
    const group = await prisma.militaryGroup.create({
      data: {
        name: name.trim(),
        description: description?.trim(),
        branch: branch?.trim(),
        category: category?.trim(),
        imageUrl,
        isPublic,
        createdById: userId
      },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true }
        },
        _count: {
          select: {
            members: true,
            posts: true
          }
        }
      }
    });

    // Automatically add creator as admin member
    await prisma.groupMember.create({
      data: {
        groupId: group.id,
        userId: user.id,
        role: 'admin'
      }
    });

    return NextResponse.json({ group }, { status: 201 });
  } catch (error) {
    console.error('Error creating group:', error);
    return NextResponse.json(
      { error: 'Failed to create group' },
      { status: 500 }
    );
  }
}

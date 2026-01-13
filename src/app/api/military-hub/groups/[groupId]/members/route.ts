import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// GET /api/military-hub/groups/[groupId]/members - Get group members
export async function GET(
  request: NextRequest,
  { params }: { params: { groupId: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { groupId } = params;

    // Check if group exists and is accessible
    const group = await prisma.militaryGroup.findUnique({
      where: { id: groupId },
      include: {
        members: {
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
          orderBy: { joinedAt: 'asc' }
        }
      }
    });

    if (!group) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    }

    // Check if user has access (public group or member)
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { subscription: true, paystackSubscription: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const now = new Date();
    const isProActive = user.subscription
      ? user.subscription.isActive &&
        user.subscription.status === 'active' &&
        new Date(user.subscription.endDate) > now
      : user.paystackSubscription
        ? user.paystackSubscription.status === 'active' &&
          new Date(user.paystackSubscription.currentPeriodEnd) > now
        : false;

    if (!isProActive) {
      return NextResponse.json({ error: 'Pro subscription required' }, { status: 403 });
    }

    const isMember = group.members.some(member => member.userId === user.id);
    
    if (!group.isPublic && !isMember) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    return NextResponse.json({ members: group.members });
  } catch (error) {
    console.error('Error fetching group members:', error);
    return NextResponse.json(
      { error: 'Failed to fetch group members' },
      { status: 500 }
    );
  }
}

// POST /api/military-hub/groups/[groupId]/members - Join group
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

    // Check if group exists
    const group = await prisma.militaryGroup.findUnique({
      where: { id: groupId }
    });

    if (!group) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { subscription: true, paystackSubscription: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const now = new Date();
    const isProActive = user.subscription
      ? user.subscription.isActive &&
        user.subscription.status === 'active' &&
        new Date(user.subscription.endDate) > now
      : user.paystackSubscription
        ? user.paystackSubscription.status === 'active' &&
          new Date(user.paystackSubscription.currentPeriodEnd) > now
        : false;

    if (!isProActive) {
      return NextResponse.json({ error: 'Pro subscription required' }, { status: 403 });
    }

    // Check if already a member
    const existingMember = await prisma.groupMember.findUnique({
      where: {
        groupId_userId: {
          groupId,
          userId: user.id
        }
      }
    });

    if (existingMember) {
      return NextResponse.json(
        { error: 'Already a member of this group' },
        { status: 400 }
      );
    }

    // Add user to group
    const membership = await prisma.groupMember.create({
      data: {
        groupId,
        userId: user.id,
        role: 'member'
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        }
      }
    });

    return NextResponse.json({ membership }, { status: 201 });
  } catch (error) {
    console.error('Error joining group:', error);
    return NextResponse.json(
      { error: 'Failed to join group' },
      { status: 500 }
    );
  }
}

// DELETE /api/military-hub/groups/[groupId]/members - Leave group
export async function DELETE(
  request: NextRequest,
  { params }: { params: { groupId: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { groupId } = params;

    // Get user
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { subscription: true, paystackSubscription: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const now = new Date();
    const isProActive = user.subscription
      ? user.subscription.isActive &&
        user.subscription.status === 'active' &&
        new Date(user.subscription.endDate) > now
      : user.paystackSubscription
        ? user.paystackSubscription.status === 'active' &&
          new Date(user.paystackSubscription.currentPeriodEnd) > now
        : false;

    if (!isProActive) {
      return NextResponse.json({ error: 'Pro subscription required' }, { status: 403 });
    }

    // Check if user is a member
    const membership = await prisma.groupMember.findUnique({
      where: {
        groupId_userId: {
          groupId,
          userId: user.id
        }
      }
    });

    if (!membership) {
      return NextResponse.json(
        { error: 'Not a member of this group' },
        { status: 400 }
      );
    }

    // Check if user is the group creator/admin - prevent leaving if they're the only admin
    const group = await prisma.militaryGroup.findUnique({
      where: { id: groupId },
      include: {
        members: {
          where: { role: 'admin' }
        }
      }
    });

    if (group?.createdById === user.id && group.members.length === 1) {
      return NextResponse.json(
        { error: 'Cannot leave group as the only admin. Transfer ownership first.' },
        { status: 400 }
      );
    }

    // Remove membership
    await prisma.groupMember.delete({
      where: {
        groupId_userId: {
          groupId,
          userId: user.id
        }
      }
    });

    return NextResponse.json({ message: 'Successfully left the group' });
  } catch (error) {
    console.error('Error leaving group:', error);
    return NextResponse.json(
      { error: 'Failed to leave group' },
      { status: 500 }
    );
  }
}

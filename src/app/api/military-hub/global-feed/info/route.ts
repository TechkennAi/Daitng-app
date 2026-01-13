import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

async function ensureGlobalFeedGroup() {
  let group = await prisma.militaryGroup.findFirst({
    where: { name: 'Global Feed' }
  });
  if (!group) {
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
  return group;
}

// GET /api/military-hub/global-feed/info - Get Global Feed group metadata
export async function GET(_request: NextRequest) {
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

    const group = await ensureGlobalFeedGroup();

    const [postsCount, membersCount] = await Promise.all([
      prisma.groupPost.count({ where: { groupId: group.id } }),
      prisma.groupMember.count({ where: { groupId: group.id } })
    ]);

    // Determine if the current user is a member of the Global Feed group
    const membership = await prisma.groupMember.findUnique({
      where: {
        groupId_userId: {
          groupId: group.id,
          userId: session.user.id
        }
      }
    });

    return NextResponse.json({
      group: {
        id: group.id,
        name: group.name,
        description: group.description,
        isPublic: group.isPublic,
        postsCount,
        membersCount,
        isMember: !!membership
      }
    });
  } catch (error) {
    console.error('Error fetching global feed info:', error);
    return NextResponse.json({ error: 'Failed to fetch group info' }, { status: 500 });
  }
}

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

    // Get notifications for the user
    const notifications = await prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 50 // Limit to 50 most recent notifications
    });

    // Parse data and batch fetch all unique senderIds to avoid N+1 queries
    const parsedList = notifications.map((notification) => {
      try {
        const parsed = notification.data ? JSON.parse(notification.data) : null;
        return { notification, parsed };
      } catch (error) {
        console.error('Error parsing notification data:', error);
        return { notification, parsed: null };
      }
    });

    const senderIds = Array.from(
      new Set(
        parsedList
          .map((item) => item.parsed?.senderId)
          .filter((id) => typeof id === 'string' && id.length > 0)
      )
    );

    const sendersById = senderIds.length
      ? await prisma.user.findMany({
          where: { id: { in: senderIds } },
          select: { id: true, name: true }
        }).then((users) =>
          users.reduce<Record<string, { id: string; name: string | null }>>((acc, u) => {
            acc[u.id] = { id: u.id, name: u.name ?? null };
            return acc;
          }, {})
        )
      : {};

    const notificationsWithSender = parsedList.map(({ notification, parsed }) => {
      const senderId = parsed?.senderId || null;
      const sender = senderId ? sendersById[senderId] : undefined;

      return {
        ...notification,
        senderId: sender ? sender.id : null,
        senderName: sender ? parsed?.senderName || sender.name : null
      };
    });

    // Get unread count
    const unreadCount = await prisma.notification.count({
      where: {
        userId: user.id,
        read: false
      }
    });

    // Add short-term cache headers to reduce repeated SELECTs for identical requests
    const response = NextResponse.json({
      notifications: notificationsWithSender,
      unreadCount
    });
    // Cache for 10 seconds on CDN and allow client to revalidate quickly
    response.headers.set('Cache-Control', 'public, max-age=10, s-maxage=10');
    return response;
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { notificationId, markAllAsRead } = await request.json();

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (markAllAsRead) {
      // Mark all notifications as read
      await prisma.notification.updateMany({
        where: {
          userId: user.id,
          read: false
        },
        data: { read: true }
      });
    } else if (notificationId) {
      // Mark specific notification as read
      await prisma.notification.update({
        where: {
          id: notificationId,
          userId: user.id // Ensure user owns the notification
        },
        data: { read: true }
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating notifications:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}